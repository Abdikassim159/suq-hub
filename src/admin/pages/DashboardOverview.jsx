// src/admin/pages/DashboardOverview.jsx
import { useState, useEffect, useMemo } from "react";
import {
  Package,
  ShoppingCart,
  DollarSign,
  AlertTriangle,
  TrendingUp,
  PieChart,
  ArrowUp,
  Boxes,
  Users,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart as RePieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { productApi, salesApi, inventoryApi, userApi } from "../../services/api";

function DashboardOverview() {
  const [data, setData] = useState({
    products: [],
    sales: [],
    lowStock: [],
    users: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsRes, salesRes, lowStockRes, usersRes] = await Promise.all([
          productApi.getAll(),
          salesApi.getAllSales(),
          inventoryApi.getLowStock(),
          userApi.getAll(),
        ]);
        setData({
          products: productsRes.data,
          sales: salesRes.data,
          lowStock: lowStockRes.data,
          users: usersRes.data,
        });
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
        setError("Failed to load dashboard data. Is the backend running on :8000?");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // ---- Stats ----
  const stats = useMemo(() => {
    const totalSales = data.sales.reduce((sum, s) => sum + (s.total || 0), 0);
    const today = new Date().toISOString().slice(0, 10);
    const todaySales = data.sales
      .filter((s) => (s.date || s.created_at || "").slice(0, 10) === today)
      .reduce((sum, s) => sum + (s.total || 0), 0);

    const totalProducts = data.products.length;
    const lowStockCount = data.lowStock.length;
    const stockValue = data.products.reduce(
      (sum, p) => sum + (p.price || 0) * (p.stock || 0),
      0
    );
    const totalCustomers = data.users.filter((u) => u.role !== "admin").length;

    return {
      totalSales,
      todaySales,
      totalProducts,
      lowStockCount,
      stockValue,
      totalCustomers,
      totalSalesCount: data.sales.length,
    };
  }, [data]);

  // ---- Sales per day (last 7 days) ----
  const salesData = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push(d.toISOString().slice(0, 10));
    }
    const map = {};
    days.forEach((d) => (map[d] = 0));
    data.sales.forEach((s) => {
      const date = (s.date || s.created_at || "").slice(0, 10);
      if (map[date] !== undefined) map[date] += s.total || 0;
    });
    return days.map((d) => ({
      day: new Date(d).toLocaleDateString("en", { weekday: "short" }),
      sales: map[d],
    }));
  }, [data.sales]);

  // ---- Sales by category ----
  const categoryData = useMemo(() => {
    const catMap = {};
    data.sales.forEach((sale) => {
      (sale.items || []).forEach((item) => {
        const cat = item.category || "Other";
        catMap[cat] = (catMap[cat] || 0) + (item.qty || 0) * (item.price || 0);
      });
    });
    const colors = ["#8b5cf6", "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#14b8a6"];
    return Object.entries(catMap).map(([name, value], i) => ({
      name,
      value,
      color: colors[i % colors.length],
    }));
  }, [data.sales]);

  // ---- Recent sales ----
  const recentSales = useMemo(() => {
    return [...data.sales]
      .sort((a, b) => new Date(b.date || b.created_at) - new Date(a.date || a.created_at))
      .slice(0, 5);
  }, [data.sales]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl bg-red-50 border border-red-200 p-6 text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Sales"
          value={`KSh ${stats.totalSales.toLocaleString()}`}
          growth="+18.6%"
          icon={<DollarSign className="h-6 w-6 text-emerald-600" />}
          bgColor="bg-emerald-50"
        />
        <StatCard
          title="Today's Sales"
          value={`KSh ${stats.todaySales.toLocaleString()}`}
          icon={<ShoppingCart className="h-6 w-6 text-blue-600" />}
          bgColor="bg-blue-50"
        />
        <StatCard
          title="Total Products"
          value={stats.totalProducts}
          icon={<Package className="h-6 w-6 text-purple-600" />}
          bgColor="bg-purple-50"
        />
        <StatCard
          title="Low Stock Items"
          value={stats.lowStockCount}
          icon={<AlertTriangle className="h-6 w-6 text-red-600" />}
          bgColor="bg-red-50"
        />
      </div>

      {/* Second row stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatCard
          title="Total Stock Value"
          value={`KSh ${stats.stockValue.toLocaleString()}`}
          icon={<Boxes className="h-6 w-6 text-teal-600" />}
          bgColor="bg-teal-50"
        />
        <StatCard
          title="Total Sales Count"
          value={stats.totalSalesCount}
          icon={<TrendingUp className="h-6 w-6 text-indigo-600" />}
          bgColor="bg-indigo-50"
        />
        <StatCard
          title="Total Customers"
          value={stats.totalCustomers}
          icon={<Users className="h-6 w-6 text-orange-600" />}
          bgColor="bg-orange-50"
        />
      </div>

      {/* Sales Overview Chart */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-purple-600" />
            <h3 className="text-lg font-semibold text-slate-900">Sales — Last 7 Days</h3>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={320}>
          <AreaChart data={salesData}>
            <defs>
              <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="day" stroke="#64748b" />
            <YAxis stroke="#64748b" tickFormatter={(v) => `KSh ${v / 1000}K`} />
            <Tooltip formatter={(v) => [`KSh ${v.toLocaleString()}`, "Sales"]} />
            <Area type="monotone" dataKey="sales" stroke="#8b5cf6" fill="url(#salesGradient)" strokeWidth={3} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Category Pie + Low Stock / Recent Sales */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Sales by Category */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <PieChart className="h-5 w-5 text-purple-600" />
            <h3 className="text-lg font-semibold text-slate-900">Sales by Category</h3>
          </div>
          {categoryData.length === 0 ? (
            <p className="text-center text-slate-400 py-12">No sales data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <RePieChart>
                <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                  {categoryData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `KSh ${v.toLocaleString()}`} />
                <Legend />
              </RePieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <h3 className="text-lg font-semibold text-slate-900">Low Stock Alerts</h3>
          </div>
          <div className="space-y-3">
            {data.lowStock.length === 0 ? (
              <p className="text-center text-slate-400 py-8">All products are well stocked ✅</p>
            ) : (
              data.lowStock.slice(0, 5).map((p) => (
                <div key={p.id} className="flex items-center justify-between p-3 bg-red-50 rounded-xl">
                  <div>
                    <p className="font-semibold text-slate-900">{p.name}</p>
                    <p className="text-xs text-slate-500">Reorder level: {p.reorder_level}</p>
                  </div>
                  <span className="text-sm font-bold text-red-600">{p.stock} left</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Sales */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <ShoppingCart className="h-5 w-5 text-purple-600" />
          <h3 className="text-lg font-semibold text-slate-900">Recent Sales</h3>
        </div>
        <div className="space-y-3">
          {recentSales.length === 0 ? (
            <p className="text-center text-slate-400 py-6">No sales recorded yet</p>
          ) : (
            recentSales.map((sale) => (
              <div key={sale.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <div>
                  <p className="font-semibold text-slate-900">Sale #{sale.id}</p>
                  <p className="text-xs text-slate-500">{sale.cashier || "Cashier"} • {sale.date || sale.created_at}</p>
                </div>
                <p className="font-bold text-purple-600">KSh {sale.total?.toLocaleString() || 0}</p>
                <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">
                  {sale.payment_method || "Cash"}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, growth, icon, bgColor }) {
  const isPositive = growth?.startsWith("+");
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition">
      <div className="flex items-center justify-between">
        <div className={`mb-3 inline-flex rounded-2xl ${bgColor} p-3`}>{icon}</div>
        {growth && (
          <div className={`flex items-center gap-1 text-sm font-medium ${isPositive ? "text-green-600" : "text-red-600"}`}>
            {isPositive ? <ArrowUp className="h-3 w-3" /> : <ArrowUp className="h-3 w-3 rotate-180" />}
            {growth}
          </div>
        )}
      </div>
      <p className="text-sm text-slate-500">{title}</p>
      <h3 className="mt-1 text-2xl font-bold text-slate-900">{value}</h3>
    </div>
  );
}

export default DashboardOverview;