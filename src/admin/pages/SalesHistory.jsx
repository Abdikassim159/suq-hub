// src/admin/pages/SalesHistory.jsx
import { useState, useEffect, useMemo } from "react";
import { salesApi } from "../../services/api";
import {
  Search, Calendar, Receipt, Eye, X, Printer, TrendingUp,
  DollarSign, ShoppingCart, Filter, RefreshCw,
} from "lucide-react";

export default function SalesHistory() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [selectedSale, setSelectedSale] = useState(null);

  const loadSales = async () => {
    try {
      setLoading(true);
      const res = await salesApi.getAllSales();
      setSales(res.data);
    } catch (err) {
      console.error("Failed to load sales:", err);
      setSales([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSales();
  }, []);

  // Normalize date to YYYY-MM-DD
  const toISODate = (d) => (d ? new Date(d).toISOString().slice(0, 10) : "");

  const filtered = useMemo(() => {
    return sales
      .filter((s) => {
        const saleDate = toISODate(s.date || s.created_at);
        const matchFrom = !fromDate || saleDate >= fromDate;
        const matchTo = !toDate || saleDate <= toDate;
        const matchPay = paymentFilter === "all" || s.payment_method === paymentFilter;
        const q = search.toLowerCase();
        const matchSearch =
          !q ||
          String(s.id).toLowerCase().includes(q) ||
          (s.customer_name || "").toLowerCase().includes(q) ||
          (s.cashier || "").toLowerCase().includes(q) ||
          (s.items || []).some((i) => (i.name || "").toLowerCase().includes(q));
        return matchFrom && matchTo && matchPay && matchSearch;
      })
      .sort((a, b) => new Date(b.date || b.created_at) - new Date(a.date || a.created_at));
  }, [sales, fromDate, toDate, paymentFilter, search]);

  const summary = useMemo(() => {
    const totalRevenue = filtered.reduce((sum, s) => sum + (s.total || 0), 0);
    const totalItems = filtered.reduce(
      (sum, s) => sum + (s.items || []).reduce((n, i) => n + (i.qty || 0), 0),
      0
    );
    const avgSale = filtered.length ? totalRevenue / filtered.length : 0;
    return {
      count: filtered.length,
      totalRevenue,
      totalItems,
      avgSale,
    };
  }, [filtered]);

  const handlePrint = (sale) => {
    const w = window.open("", "", "width=400,height=600");
    w.document.write(`
      <html><head><title>Receipt #${sale.id}</title>
      <style>
        body{font-family:monospace;padding:20px;}
        .row{display:flex;justify-content:space-between;margin:4px 0;}
        hr{border:none;border-top:1px dashed #000;}
      </style></head><body>
        <div style="text-align:center;font-weight:bold">SUQ HUB</div>
        <div style="text-align:center;font-size:12px">Receipt #${sale.id}</div>
        <hr/>
        <div class="row"><span>Date:</span><span>${new Date(sale.date).toLocaleString()}</span></div>
        <div class="row"><span>Customer:</span><span>${sale.customer_name || "Walk-in Customer"}</span></div>
        <div class="row"><span>Cashier:</span><span>${sale.cashier || "Admin"}</span></div>
        <hr/>
        ${(sale.items || [])
          .map(
            (i) =>
              `<div class="row"><span>${i.name} x${i.qty}</span><span>KSh ${(i.price * i.qty).toLocaleString()}</span></div>`
          )
          .join("")}
        <hr/>
        <div class="row" style="font-weight:bold"><span>TOTAL</span><span>KSh ${(sale.total || 0).toLocaleString()}</span></div>
        <div class="row"><span>Paid via</span><span>${sale.payment_method || "Cash"}</span></div>
        <hr/>
        <div style="text-align:center;font-size:12px">Thank you for shopping with us!</div>
      </body></html>
    `);
    w.document.close();
    w.focus();
    w.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">Sales History</h1>
        <button
          onClick={loadSales}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white text-sm font-medium hover:bg-slate-50"
        >
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard icon={Receipt} label="Total Sales" value={summary.count} color="text-blue-600" bg="bg-blue-50" />
        <SummaryCard icon={DollarSign} label="Total Revenue" value={`KSh ${summary.totalRevenue.toLocaleString()}`} color="text-green-600" bg="bg-green-50" />
        <SummaryCard icon={ShoppingCart} label="Items Sold" value={summary.totalItems} color="text-purple-600" bg="bg-purple-50" />
        <SummaryCard icon={TrendingUp} label="Avg Sale" value={`KSh ${Math.round(summary.avgSale).toLocaleString()}`} color="text-orange-600" bg="bg-orange-50" />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by ID, customer, cashier, or item..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-slate-400" />
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none"
          />
          <span className="text-slate-400 text-sm">to</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none"
          >
            <option value="all">All Payments</option>
            <option value="Cash">Cash</option>
            <option value="M-Pesa">M-Pesa</option>
            <option value="Card">Card</option>
          </select>
        </div>

        {(fromDate || toDate || paymentFilter !== "all" || search) && (
          <button
            onClick={() => { setFromDate(""); setToDate(""); setPaymentFilter("all"); setSearch(""); }}
            className="text-sm text-purple-600 hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Sales Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 uppercase text-xs">
              <tr>
                <th className="text-left px-4 py-3">Receipt #</th>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-left px-4 py-3">Customer</th>
                <th className="text-left px-4 py-3">Cashier</th>
                <th className="text-left px-4 py-3">Items</th>
                <th className="text-right px-4 py-3">Total</th>
                <th className="text-left px-4 py-3">Payment</th>
                <th className="text-center px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center">
                    <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-slate-400">
                    No sales found
                  </td>
                </tr>
              ) : (
                filtered.map((sale) => (
                  <tr key={sale.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-purple-600">#{sale.id}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {sale.date ? new Date(sale.date).toLocaleDateString() : "-"}
                      <div className="text-xs text-slate-400">
                        {sale.date ? new Date(sale.date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
                      </div>
                    </td>
                    <td className="px-4 py-3">{sale.customer_name || "Walk-in Customer"}</td>
                    <td className="px-4 py-3">{sale.cashier || "Admin"}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {(sale.items || []).reduce((n, i) => n + (i.qty || 0), 0)} items
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-800">
                      KSh {(sale.total || 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        sale.payment_method === "Cash" ? "bg-green-100 text-green-700" :
                        sale.payment_method === "M-Pesa" ? "bg-blue-100 text-blue-700" :
                        "bg-purple-100 text-purple-700"
                      }`}>
                        {sale.payment_method || "Cash"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-center gap-1">
                        <button
                          onClick={() => setSelectedSale(sale)}
                          title="View Receipt"
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handlePrint(sale)}
                          title="Print Receipt"
                          className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 text-sm text-slate-500 border-t border-slate-100">
          Showing {filtered.length} of {sales.length} sales
        </div>
      </div>

      {/* Receipt Detail Modal */}
      {selectedSale && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold flex items-center gap-2">
                <Receipt className="w-5 h-5 text-purple-600" /> Receipt #{selectedSale.id}
              </h2>
              <button onClick={() => setSelectedSale(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="font-mono text-sm text-slate-700 border rounded-lg p-4 bg-slate-50">
              <div className="text-center font-bold">SUQ HUB</div>
              <div className="text-center text-xs text-slate-500">Receipt #{selectedSale.id}</div>
              <hr className="my-2 border-slate-300" />
              <div className="flex justify-between"><span>Date:</span><span>{new Date(selectedSale.date).toLocaleString()}</span></div>
              <div className="flex justify-between"><span>Customer:</span><span>{selectedSale.customer_name || "Walk-in Customer"}</span></div>
              <div className="flex justify-between"><span>Cashier:</span><span>{selectedSale.cashier || "Admin"}</span></div>
              <hr className="my-2 border-slate-300" />
              {(selectedSale.items || []).map((i, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>{i.name} x{i.qty}</span>
                  <span>KSh {(i.price * i.qty).toLocaleString()}</span>
                </div>
              ))}
              <hr className="my-2 border-slate-300" />
              <div className="flex justify-between font-bold">
                <span>TOTAL</span><span>KSh {(selectedSale.total || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between"><span>Paid via</span><span>{selectedSale.payment_method || "Cash"}</span></div>
            </div>

            <button
              onClick={() => handlePrint(selectedSale)}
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

function SummaryCard({ icon: Icon, label, value, color, bg }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div className={`p-2 rounded-lg ${bg}`}>
          <Icon className={`w-5 h-5 ${color}`} />
        </div>
        <span className="text-xl font-bold text-slate-900">{value}</span>
      </div>
      <p className="mt-2 text-xs text-slate-500">{label}</p>
    </div>
  );
}