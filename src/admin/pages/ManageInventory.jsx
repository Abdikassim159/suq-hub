import { useState, useEffect } from "react";
import { inventoryApi, productApi } from "../../services/api";
import { Package, AlertTriangle, DollarSign, ArrowUpCircle, ArrowDownCircle, History, X } from "lucide-react";

export default function ManageInventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null); // 'in' | 'out' | 'history' | null
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [movements, setMovements] = useState([]);
  const [form, setForm] = useState({ quantity: "", reason: "" });

  const loadInventory = async () => {
    try {
      setLoading(true);
      const res = await productApi.getAll();
      setProducts(res.data);
    } catch (err) {
      setError("Failed to load inventory. Is the backend running on :8000?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const openModal = (type, product) => {
    setSelectedProduct(product);
    setForm({ quantity: "", reason: "" });
    setModal(type);
    if (type === "history") {
      loadMovements(product.id);
    }
  };

  const closeModal = () => {
    setModal(null);
    setSelectedProduct(null);
    setMovements([]);
  };

  const loadMovements = async (productId) => {
    try {
      const res = await inventoryApi.getMovements(productId);
      setMovements(res.data);
    } catch {
      setMovements([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const qty = parseInt(form.quantity);
    if (!qty || qty <= 0) return alert("Enter a valid quantity");

    try {
      if (modal === "in") {
        await inventoryApi.addStock({
          product_id: selectedProduct.id,
          quantity: qty,
          reason: form.reason || "Restock",
        });
      } else {
        await inventoryApi.reduceStock({
          product_id: selectedProduct.id,
          quantity: qty,
          reason: form.reason || "Damage/Loss",
        });
      }
      closeModal();
      loadInventory();
    } catch (err) {
      alert("Failed to update stock: " + (err.response?.data?.detail || err.message));
    }
  };

  const isLow = (p) => p.stock <= (p.reorder_level || 0);
  const stockValue = (p) => (p.stock || 0) * (p.price || 0);

  const totalProducts = products.length;
  const lowStockCount = products.filter(isLow).length;
  const totalStockValue = products.reduce((sum, p) => sum + stockValue(p), 0);

  if (loading) return <div className="p-6 text-center text-slate-500">Loading inventory...</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Manage Inventory</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 flex items-center gap-4">
          <Package className="w-10 h-10 text-blue-600" />
          <div>
            <div className="text-2xl font-bold">{totalProducts}</div>
            <div className="text-sm text-slate-500">Total Products</div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 flex items-center gap-4">
          <AlertTriangle className="w-10 h-10 text-red-500" />
          <div>
            <div className="text-2xl font-bold text-red-600">{lowStockCount}</div>
            <div className="text-sm text-slate-500">Low Stock Items</div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 flex items-center gap-4">
          <DollarSign className="w-10 h-10 text-green-600" />
          <div>
            <div className="text-2xl font-bold">KSh {totalStockValue.toLocaleString()}</div>
            <div className="text-sm text-slate-500">Total Stock Value</div>
          </div>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500 uppercase text-xs">
            <tr>
              <th className="text-left px-4 py-3">Product</th>
              <th className="text-left px-4 py-3">Category</th>
              <th className="text-right px-4 py-3">Price</th>
              <th className="text-right px-4 py-3">Stock</th>
              <th className="text-right px-4 py-3">Reorder</th>
              <th className="text-right px-4 py-3">Stock Value</th>
              <th className="text-center px-4 py-3">Status</th>
              <th className="text-center px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.length === 0 && (
              <tr><td colSpan="8" className="text-center py-8 text-slate-400">No products found</td></tr>
            )}
            {products.map((p) => (
              <tr key={p.id} className={isLow(p) ? "bg-red-50" : "hover:bg-slate-50"}>
                <td className="px-4 py-3 font-medium">{p.name}</td>
                <td className="px-4 py-3">{p.category || p.category_name || "-"}</td>
                <td className="px-4 py-3 text-right">KSh {(p.price || 0).toLocaleString()}</td>
                <td className="px-4 py-3 text-right font-semibold">{p.stock ?? 0}</td>
                <td className="px-4 py-3 text-right text-slate-500">{p.reorder_level ?? 0}</td>
                <td className="px-4 py-3 text-right">KSh {stockValue(p).toLocaleString()}</td>
                <td className="px-4 py-3 text-center">
                  {isLow(p) ? (
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">Low</span>
                  ) : (
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">OK</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-center gap-1">
                    <button onClick={() => openModal("in", p)} title="Add Stock"
                      className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg">
                      <ArrowUpCircle className="w-5 h-5" />
                    </button>
                    <button onClick={() => openModal("out", p)} title="Reduce Stock"
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg">
                      <ArrowDownCircle className="w-5 h-5" />
                    </button>
                    <button onClick={() => openModal("history", p)} title="Stock History"
                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg">
                      <History className="w-5 h-5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-4 border-b border-slate-100">
              <h2 className="font-semibold">
                {modal === "in" && "Add Stock (Stock In)"}
                {modal === "out" && "Reduce Stock (Stock Out)"}
                {modal === "history" && "Stock Movement History"}
              </h2>
              <button onClick={closeModal} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {modal === "history" ? (
              <div className="p-4 max-h-96 overflow-y-auto">
                <p className="text-sm text-slate-500 mb-3">Product: <strong>{selectedProduct?.name}</strong></p>
                {movements.length === 0 ? (
                  <p className="text-center text-slate-400 py-6">No movements recorded</p>
                ) : (
                  <ul className="space-y-2">
                    {movements.map((m) => (
                      <li key={m.id} className="flex items-center justify-between text-sm border-b border-slate-100 pb-2">
                        <div>
                          <span className={m.type === "IN" ? "text-green-600 font-medium" : "text-red-600 font-medium"}>
                            {m.type === "IN" ? "+" : "-"}{m.quantity}
                          </span>
                          <span className="text-slate-600 ml-2">{m.reason}</span>
                        </div>
                        <span className="text-slate-400 text-xs">{m.date || m.created_at}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-4 space-y-4">
                <p className="text-sm text-slate-500">
                  Product: <strong>{selectedProduct?.name}</strong> (Current stock: {selectedProduct?.stock ?? 0})
                </p>
                <div>
                  <label className="block text-sm font-medium mb-1">Quantity</label>
                  <input type="number" min="1" required value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Reason</label>
                  <input type="text" value={form.reason}
                    onChange={(e) => setForm({ ...form, reason: e.target.value })}
                    placeholder={modal === "in" ? "e.g., Purchase from supplier" : "e.g., Damaged goods / Sold"}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div className="flex gap-2 justify-end">
                  <button type="button" onClick={closeModal} className="px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-50">
                    Cancel
                  </button>
                  <button type="submit"
                    className={`px-4 py-2 rounded-lg text-white ${modal === "in" ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"}`}>
                    {modal === "in" ? "Add Stock" : "Reduce Stock"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}