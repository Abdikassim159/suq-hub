// src/admin/pages/InventoryReports.jsx
import { useState, useEffect, useMemo } from "react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, Legend, LineChart, Line, AreaChart, Area,
} from "recharts";
import {
  TrendingUp, Package, AlertTriangle, DollarSign, Download, RefreshCw,
  Calendar, Boxes, ShoppingCart, ArrowUp, ArrowDown, FileText,
} from "lucide-react";
import { productApi, salesApi, inventoryApi } from "../../services/api";

const COLORS = ["#8b5cf6", "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#14b8a6", "#f97316"];

export default function InventoryReports() {
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("7"); // days
  const [tab, setTab] = useState("sales"); // sales | inventory

  const loadData = async () => {
    try {
      setLoading(true);
      const [p, s, l] = await Promise.all([
        productApi.getAll(),
        salesApi.getAllSales(),
        inventoryApi.getLowStock(),
      ]);
      setProducts(p.data);
      setSales(s.data);
      setLowStock(l.data);
    } catch (err) {
      console.error("Failed to load reports:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const days = parseInt(period);

  // ---- Filtered sales by period ----
  const periodSales = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    return sales.filter((s) => new Date(s.date || s.created_at) >= cutoff);
  }, [sales, days]);

  // ---- KPI Summary ----
  const kpis = useMemo(() => {
    const revenue = periodSales.reduce((sum, s) => sum + (s.total || 0), 0);
    const count = periodSales.length;
    const itemsSold = periodSales.reduce(
      (sum, s) => sum + (s.items || []).reduce((n, i) => n + (i.qty || 0), 0),
      0
    );
    const stockValue = products.reduce((sum, p) => sum + (p.price || 0) * (p.stock || 0), 0);
    const avgSale = count ? revenue / count : 0;

    return {
      revenue,
      count,
      itemsSold,
      stockValue,
      avgSale,
      lowStockCount: lowStock.length,
    };
  }, [periodSales, products, lowStock]);

  // ---- Sales trend per day ----
  const trendData = useMemo(() => {
    const map = {};
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      map[d.toISOString().slice(0, 10)] = 0;
    }
    periodSales.forEach((s) => {
      const key = (s.date || s.created_at || "").slice(0, 10);
      if (map[key] !== undefined) map[key] += s.total || 0;
    });
    return Object.entries(map).map(([date, sales]) => ({
      date: new Date(date).toLocaleDateString("en", { month: "short", day: "numeric" }),
      sales,
    }));
  }, [periodSales, days]);

  // ---- Top selling products ----
  const topProducts = useMemo(() => {
    const map = {};
    periodSales.forEach((s) => {
      (s.items || []).forEach((i) => {
        const name = i.name || "Unknown";
        if (!map[name]) map[name] = { name, qty: 0, revenue: 0 };
        map[name].qty += i.qty || 0;
        map[name].revenue += (i.qty || 0) * (i.price || 0);
      });
    });
    return Object.values(map)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 7);
  }, [periodSales]);

  // ---- Sales by category ----
  const categoryData = useMemo(() => {
    const map = {};
    periodSales.forEach((s) => {
      (s.items || []).forEach((i) => {
        const cat = i.category || "Other";
        map[cat] = (map[cat] || 0) + (i.qty || 0) * (i.price || 0);
      });
    });
    return Object.entries(map).map(([name, value], idx) => ({
      name,
      value,
      color: COLORS[idx % COLORS.length],
    }));
  }, [periodSales]);

  // ---- Stock by category ----
  const stockByCategory = useMemo(() => {
    const map = {};
    products.forEach((p) => {
      const cat = p.category || "Other";
      if (!map[cat]) map[cat] = { name: cat, stock: 0, value: 0 };
      map[cat].stock += p.stock || 0;
      map[cat].value += (p.stock || 0) * (p.price || 0);
    });
    return Object.values(map);
  }, [products]);

  // ---- Export CSV ----
  const exportCSV = () => {
    let rows = [];
    if (tab === "sales") {
      rows.push(["Receipt #", "Date", "Customer", "Cashier", "Items", "Total", "Payment"]);
      periodSales.forEach((s) => {
        rows.push([
          s.id,
          s.date || s.created_at,
          s.customer_name || "Walk-in",
          s.cashier || "Admin",
          (s.items || []).reduce((n, i) => n + (i.qty || 0), 0),
          s.total || 0,
          s.payment_method || "Cash",
        ]);
      });
    } else {
      rows.push(["Product", "Category", "Price", "Stock", "Reorder Level", "Stock Value", "Status"]);
      products.forEach((p) => {
        rows.push([
          p.name,
          p.category,
          p.price,
          p.stock,
          p.reorder_level || 10,
          (p.price || 0) * (p.stock || 0),
          (p.stock || 0) <= (p.reorder_level || 10) ? "LOW" : "OK",
        ]);
      });
    }
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${tab}-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Inventory & Sales Reports</h1>
          <p className="text-sm text-slate-500">Business performance overview for Suq Hub</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={loadData}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white text-sm font-medium hover:bg-slate-50"
          >
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
          <button
            onClick={exportCSV}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-600 text-white text-sm font-medium hover:bg-purple-700"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      {/* Tabs + Period selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setTab("sales")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              tab === "sales" ? "bg-white text-purple-600 shadow-sm" : "text-slate-500"
            }`}
          >
            Sales Report
          </button>
          <button
            onClick={() => setTab("inventory")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              tab === "inventory" ? "bg-white text-purple-600 shadow-sm" : "text-slate-500"
            }`}
          >
            Inventory Report
          </button>
        </div>

        {tab === "sales" && (
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none"
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
              <option value="365">Last 12 months</option>
            </select>
          </div>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={DollarSign} label={tab === "sales" ? "Revenue" : "Stock Value"}
          value={`KSh ${(tab === "sales" ? kpis.revenue : kpis.stockValue).toLocaleString()}`}
          color="text-emerald-600" bg="bg-emerald-50" />
        <KpiCard icon={ShoppingCart} label={tab === "sales" ? "Sales Count" : "Total Products"}
          value={tab === "sales" ? kpis.count : products.length}
          color="text-blue-600" bg="bg-blue-50" />
        <KpiCard icon={Boxes} label={tab === "sales" ? "Items Sold" : "Total Stock Units"}
          value={tab === "sales" ? kpis.itemsSold : products.reduce((n, p) => n + (p.stock || 0), 0)}
          color="text-purple-600" bg="bg-purple-50" />
        <KpiCard icon={AlertTriangle} label="Low Stock Alerts"
          value={kpis.lowStockCount} color="text-red-600" bg="bg-red-50" />
      </div>

      {tab === "sales" && (
        <>
          {/* Sales Trend */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-purple-600" />
              <h3 className="font-semibold text-slate-800">Sales Trend</h3>
            </div>
            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="repGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} tickFormatter={(v) => `KSh ${v / 1000}K`} />
                <Tooltip formatter={(v) => [`KSh ${v.toLocaleString()}`, "Sales"]} />
                <Area type="monotone" dataKey="sales" stroke="#8b5cf6" fill="url(#repGrad)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Top Selling Products */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <Package className="w-5 h-5 text-purple-600" />
                <h3 className="font-semibold text-slate-800">Top Selling Products</h3>
              </div>
              {topProducts.length === 0 ? (
                <p className="text-center text-slate-400 py-12">No sales data in this period</p>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={topProducts} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis type="number" stroke="#64748b" fontSize={12} />
                    <YAxis type="category" dataKey="name" width={110} stroke="#64748b" fontSize={11} />
                    <Tooltip formatter={(v) => [`${v} units`, "Sold"]} />
                    <Bar dataKey="qty" fill="#8b5cf6" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Sales by Category */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <ShoppingCart className="w-5 h-5 text-purple-600" />
                <h3 className="font-semibold text-slate-800">Sales by Category</h3>
              </div>
              {categoryData.length === 0 ? (
                <p className="text-center text-slate-400 py-12">No sales data in this period</p>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                      {categoryData.map((e) => (
                        <Cell key={e.name} fill={e.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => `KSh ${v.toLocaleString()}`} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </>
      )}

      {tab === "inventory" && (
        <>
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Stock by Category */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <Boxes className="w-5 h-5 text-purple-600" />
                <h3 className="font-semibold text-slate-800">Stock by Category</h3>
              </div>
              {stockByCategory.length === 0 ? (
                <p className="text-center text-slate-400 py-12">No inventory data</p>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={stockByCategory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="stock" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Stock Value by Category */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <DollarSign className="w-5 h-5 text-purple-600" />
                <h3 className="font-semibold text-slate-800">Stock Value by Category</h3>
              </div>
              {stockByCategory.length === 0 ? (
                <p className="text-center text-slate-400 py-12">No inventory data</p>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={stockByCategory}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label={(e) => `${e.name}: KSh ${(e.value / 1000).toFixed(0)}K`}
                    >
                      {stockByCategory.map((e, idx) => (
                        <Cell key={e.name} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => `KSh ${v.toLocaleString()}`} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Low Stock Table */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <h3 className="font-semibold text-slate-800">Low Stock Items</h3>
              <span className="ml-auto text-sm text-slate-500">{lowStock.length} items need attention</span>
            </div>
            {lowStock.length === 0 ? (
              <p className="text-center text-slate-400 py-12">All products are well stocked ✅</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-slate-500 uppercase text-xs">
                    <tr>
                      <th className="text-left px-4 py-3">Product</th>
                      <th className="text-left px-4 py-3">Category</th>
                      <th className="text-right px-4 py-3">Stock</th>
                      <th className="text-right px-4 py-3">Reorder Level</th>
                      <th className="text-right px-4 py-3">Shortfall</th>
                      <th className="text-right px-4 py-3">Restock Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {lowStock.map((p) => {
                      const shortfall = Math.max(0, (p.reorder_level || 10) - (p.stock || 0));
                      const restockValue = ((p.reorder_level || 10) - (p.stock || 0)) * (p.price || 0);
                      return (
                        <tr key={p.id} className="hover:bg-red-50/40">
                          <td className="px-4 py-3 font-medium">{p.name}</td>
                          <td className="px-4 py-3 text-slate-600">{p.category}</td>
                          <td className="px-4 py-3 text-right font-bold text-red-600">{p.stock}</td>
                          <td className="px-4 py-3 text-right text-slate-500">{p.reorder_level || 10}</td>
                          <td className="px-4 py-3 text-right text-orange-600 font-medium">{shortfall}</td>
                          <td className="px-4 py-3 text-right">KSh {Math.max(0, restockValue).toLocaleString()}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function KpiCard({ icon: Icon, label, value, color, bg }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className={`p-2.5 rounded-xl ${bg}`}>
          <Icon className={`w-5 h-5 ${color}`} />
        </div>
      </div>
      <p className="mt-3 text-2xl font-bold text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{label}</p>
    </div>
  );
}