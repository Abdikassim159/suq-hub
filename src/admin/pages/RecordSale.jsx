// src/admin/pages/RecordSale.jsx
import { useState, useEffect, useMemo, useRef } from "react";
import { productApi, salesApi } from "../../services/api";
import {
  Search, Plus, Minus, Trash2, ShoppingCart, Printer, CheckCircle2,
  Banknote, CreditCard, Smartphone, X, Receipt, Package,
} from "lucide-react";

export default function RecordSale() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]); // [{ id, name, price, qty, stock, category }]
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [customerName, setCustomerName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lastSale, setLastSale] = useState(null);
  const receiptRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await productApi.getAll({ status: "active" });
        setProducts(res.data);
      } catch (err) {
        console.error("Failed to load products:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return products.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q)
    );
  }, [products, search]);

  const addToCart = (product) => {
    if ((product.stock || 0) <= 0) return alert("Out of stock");
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        if (existing.qty + 1 > product.stock) {
          alert(`Only ${product.stock} units in stock`);
          return prev;
        }
        return prev.map((i) =>
          i.id === product.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: Number(product.price) || 0,
          qty: 1,
          stock: product.stock,
          category: product.category || "Other",
        },
      ];
    });
  };

  const changeQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((i) => {
          if (i.id !== id) return i;
          const newQty = i.qty + delta;
          if (newQty > i.stock) {
            alert(`Only ${i.stock} units in stock`);
            return i;
          }
          return { ...i, qty: newQty };
        })
        .filter((i) => i.qty > 0)
    );
  };

  const removeItem = (id) => setCart((prev) => prev.filter((i) => i.id !== id));

  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  const handleSave = async () => {
    if (cart.length === 0) return alert("Cart is empty");
    setSaving(true);
    try {
      const payload = {
        items: cart.map(({ id, name, price, qty, category }) => ({
          product_id: id,
          name,
          price,
          qty,
          category,
        })),
        total,
        payment_method: paymentMethod,
        customer_name: customerName || "Walk-in Customer",
        cashier: localStorage.getItem("adminName") || "Admin",
        date: new Date().toISOString(),
      };
      const res = await salesApi.createSale(payload);
      setLastSale(res.data);
      setCart([]);
      setCustomerName("");
      // Reload products to reflect reduced stock
      const productsRes = await productApi.getAll({ status: "active" });
      setProducts(productsRes.data);
    } catch (err) {
      console.error(err);
      alert("Failed to save sale. Is the backend running on :8000?");
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = () => {
    const printContents = receiptRef.current.innerHTML;
    const w = window.open("", "", "width=400,height=600");
    w.document.write(`
      <html><head><title>Receipt</title>
      <style>
        body{font-family:monospace;padding:20px;}
        .row{display:flex;justify-content:space-between;margin:4px 0;}
        hr{border:none;border-top:1px dashed #000;}
      </style></head><body>${printContents}</body></html>
    `);
    w.document.close();
    w.focus();
    w.print();
  };

  if (loading) {
    return <div className="p-6 text-center text-slate-500">Loading products...</div>;
  }

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      {/* LEFT: Product picker */}
      <div className="lg:col-span-2 space-y-4">
        <h1 className="text-2xl font-bold text-slate-800">Record Sale (POS)</h1>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search products by name, SKU, or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-slate-200 rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.length === 0 && (
            <p className="col-span-full text-center text-slate-400 py-8">No products found</p>
          )}
          {filtered.map((p) => (
            <button
              key={p.id}
              onClick={() => addToCart(p)}
              disabled={(p.stock || 0) <= 0}
              className={`text-left rounded-xl border p-4 transition ${
                (p.stock || 0) <= 0
                  ? "bg-slate-100 border-slate-200 opacity-60 cursor-not-allowed"
                  : "bg-white border-slate-200 hover:border-purple-400 hover:shadow-md"
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="font-semibold text-slate-800 text-sm">{p.name}</div>
                <Package className="w-4 h-4 text-slate-400 shrink-0" />
              </div>
              <div className="text-xs text-slate-500 mt-1">{p.category}</div>
              <div className="flex items-center justify-between mt-3">
                <span className="font-bold text-purple-600">KSh {(p.price || 0).toLocaleString()}</span>
                <span
                  className={`text-xs font-medium ${
                    (p.stock || 0) <= (p.reorder_level || 10)
                      ? "text-red-600"
                      : "text-slate-500"
                  }`}
                >
                  {p.stock} in stock
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* RIGHT: Cart / Receipt */}
      <div className="space-y-4">
        {/* Cart */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sticky top-24">
          <div className="flex items-center gap-2 mb-4">
            <ShoppingCart className="w-5 h-5 text-purple-600" />
            <h2 className="font-bold text-slate-800">Current Sale</h2>
            <span className="ml-auto text-xs text-slate-500">{cart.length} items</span>
          </div>

          {cart.length === 0 ? (
            <p className="text-center text-slate-400 py-8 text-sm">
              Click products on the left to add them to the sale.
            </p>
          ) : (
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-800">{item.name}</p>
                    <p className="text-xs text-slate-500">KSh {item.price.toLocaleString()}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => changeQty(item.id, -1)}
                      className="p-1 rounded-lg hover:bg-slate-100 text-slate-600"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold">{item.qty}</span>
                    <button
                      onClick={() => changeQty(item.id, 1)}
                      className="p-1 rounded-lg hover:bg-slate-100 text-slate-600"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="w-20 text-right text-sm font-semibold text-slate-800">
                    KSh {(item.price * item.qty).toLocaleString()}
                  </div>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="p-1 text-red-500 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-slate-200">
            <div className="flex justify-between items-center mb-3">
              <span className="text-slate-600">Total</span>
              <span className="text-2xl font-bold text-purple-600">
                KSh {total.toLocaleString()}
              </span>
            </div>

            <div className="mb-3">
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Customer Name (optional)
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Walk-in Customer"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div className="mb-4">
              <label className="block text-xs font-medium text-slate-500 mb-2">
                Payment Method
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: "Cash", icon: Banknote },
                  { label: "M-Pesa", icon: Smartphone },
                  { label: "Card", icon: CreditCard },
                ].map(({ label, icon: Icon }) => (
                  <button
                    key={label}
                    onClick={() => setPaymentMethod(label)}
                    className={`flex flex-col items-center gap-1 py-2 rounded-lg border text-xs font-medium transition ${
                      paymentMethod === label
                        ? "bg-purple-600 text-white border-purple-600"
                        : "bg-white border-slate-200 text-slate-600 hover:border-purple-300"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleSave}
              disabled={saving || cart.length === 0}
              className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition"
            >
              <CheckCircle2 className="w-5 h-5" />
              {saving ? "Saving..." : "Complete Sale"}
            </button>
          </div>
        </div>
      </div>

      {/* Receipt Modal */}
      {lastSale && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg flex items-center gap-2">
                <Receipt className="w-5 h-5 text-green-600" /> Sale Complete
              </h2>
              <button onClick={() => setLastSale(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div ref={receiptRef} className="font-mono text-sm text-slate-700 border rounded-lg p-4 bg-slate-50">
              <div className="text-center font-bold">SUQ HUB</div>
              <div className="text-center text-xs text-slate-500">Receipt #{lastSale.id}</div>
              <hr className="my-2 border-slate-300" />
              <div className="row flex justify-between"><span>Date:</span><span>{new Date(lastSale.date).toLocaleString()}</span></div>
              <div className="row flex justify-between"><span>Customer:</span><span>{lastSale.customer_name}</span></div>
              <div className="row flex justify-between"><span>Cashier:</span><span>{lastSale.cashier}</span></div>
              <hr className="my-2 border-slate-300" />
              {lastSale.items?.map((i, idx) => (
                <div key={idx} className="row flex justify-between">
                  <span>{i.name} x{i.qty}</span>
                  <span>KSh {(i.price * i.qty).toLocaleString()}</span>
                </div>
              ))}
              <hr className="my-2 border-slate-300" />
              <div className="row flex justify-between font-bold">
                <span>TOTAL</span><span>KSh {lastSale.total?.toLocaleString()}</span>
              </div>
              <div className="row flex justify-between"><span>Paid via</span><span>{lastSale.payment_method}</span></div>
              <hr className="my-2 border-slate-300" />
              <div className="text-center text-xs text-slate-500">Thank you for shopping with us!</div>
            </div>

            <button
              onClick={handlePrint}
              className="w-full mt-4 bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-xl font-medium flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4" /> Print Receipt
            </button>
          </div>
        </div>
      )}
    </div>
  );
}