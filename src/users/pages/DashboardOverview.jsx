// src/users/pages/DashboardOverview.jsx
import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  DollarSign,
  Receipt,
  TrendingUp,
  AlertTriangle,
  ShoppingCart,
  Clock,
  ChevronRight,
  Package,
} from "lucide-react";
import { salesApi, inventoryApi } from "../../services/api";

export default function DashboardOverview() {
  const [user, setUser] = useState(null);
  const [sales, setSales] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem("user") || "null");
    setUser(currentUser);

    (async () => {
      try {
        const [salesRes, lowStockRes] = await Promise.all([
          salesApi.getAllSales(),
          inventoryApi.getLowStock(),
        ]);
        setSales(salesRes.data);
        setLowStock(lowStockRes.data);
      } catch (err) {
        console.error("Failed to load dashboard data:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const today = new Date().toISOString().slice(0, 10);

  const stats = useMemo(() => {
    const todaysSales = sales.filter(
      (s) => (s.date || s.created_at || "").slice(0, 10) === today
    );

    const todayRevenue = todaysSales.reduce((n, s) => n + (s.total || 0), 0);
    const todayCount = todaysSales.length;

    const totalRevenue = sales.reduce((n, s) => n + (s.total || 0), 0);
    const totalCount = sales.length;

    const totalItemsSold = sales.reduce(
      (n, s) => n + (s.items || []).reduce((m, i) => m + (i.qty || 0), 0),
      0
    );

    return {
      todayRevenue,
      todayCount,
      totalRevenue,
      totalCount,
      totalItemsSold,
      lowStockCount: lowStock.length,
    };
  }, [sales, lowStock, today]);

  const recentSales = useMemo(() => {
    return [...sales]
      .sort((a, b) => new Date(b.date || b.created_at) - new Date(a.date || a.created_at))
      .slice(0, 5);
  }, [sales]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
      </div>
    );
  }

  const firstName =
    user?.firstName || user?.name?.split(" ")[0] || user?.email?.split("@")[0] || "Staff";

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Welcome back, {firstName}! 👋</h1>
        <p className="text-purple-100">
          Here's today's sales activity and stock alerts.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          icon={DollarSign}
          label="Today's Sales"
          value={`KSh ${stats.todayRevenue.toLocaleString()}`}
          color="text-emerald-600"
          bg="bg-emerald-50"
          sub={`${stats.todayCount} transactions`}
        />
        <StatCard
          icon={Receipt}
          label="Total Sales"
          value={`KSh ${stats.totalRevenue.toLocaleString()}`}
          color="text-purple-600"
          bg="bg-purple-50"
          sub={`${stats.totalCount} sales recorded`}
        />
        <StatCard
          icon={ShoppingCart}
          label="Items Sold"
          value={stats.totalItemsSold}
          color="text-blue-600"
          bg="bg-blue-50"
          sub="All-time units"
        />
        <StatCard
          icon={AlertTriangle}
          label="Low Stock Alerts"
          value={stats.lowStockCount}
          color="text-red-600"
          bg="bg-red-50"
          sub={stats.lowStockCount > 0 ? "Needs restock" : "All good"}
        />
      </div>

      {/* Recent Sales + Low Stock side by side */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Sales */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
            <div>
              <h3 className="font-bold text-slate-900">Recent Sales</h3>
              <p className="text-xs text-slate-500 mt-0.5">Your latest transactions</p>
            </div>
            <Link
              to="/dashboard/my-sales"
              className="text-sm text-purple-600 hover:text-purple-700 font-medium flex items-center gap-1"
            >
              View All <ChevronRight size={14} />
            </Link>
          </div>

          {recentSales.length === 0 ? (
            <div className="p-8 text-center">
              <Receipt size={40} className="mx-auto text-slate-300 mb-3" />
              <p className="text-slate-500 text-sm">No sales recorded yet</p>
              <Link
                to="/dashboard/record-sale"
                className="mt-3 inline-block text-purple-600 hover:underline text-sm"
              >
                Record First Sale →
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentSales.map((sale) => (
                <div key={sale.id} className="px-6 py-3 hover:bg-slate-50 transition">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-slate-800 text-sm">
                        Sale #{sale.id}
                      </p>
                      <p className="text-xs text-slate-500">
                        {sale.customer_name || "Walk-in"} •{" "}
                        {new Date(sale.date || sale.created_at).toLocaleString([], {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-purple-600 text-sm">
                        KSh {(sale.total || 0).toLocaleString()}
                      </p>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">
                        {sale.payment_method || "Cash"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
            <div>
              <h3 className="font-bold text-slate-900">Low Stock Alerts</h3>
              <p className="text-xs text-slate-500 mt-0.5">Products that need restocking</p>
            </div>
            <Link
              to="/dashboard/low-stock"
              className="text-sm text-purple-600 hover:text-purple-700 font-medium flex items-center gap-1"
            >
              View All <ChevronRight size={14} />
            </Link>
          </div>

          {lowStock.length === 0 ? (
            <div className="p-8 text-center">
              <Package size={40} className="mx-auto text-green-300 mb-3" />
              <p className="text-green-600 text-sm font-medium">All products are well stocked ✅</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {lowStock.slice(0, 5).map((p) => (
                <div key={p.id} className="px-6 py-3 hover:bg-red-50/40 transition">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-slate-800 text-sm">{p.name}</p>
                      <p className="text-xs text-slate-500">
                        {p.category} • Reorder at {p.reorder_level || 10}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-red-600 text-sm">{p.stock} left</p>
                      <p className="text-[10px] text-slate-400">
                        KSh {(p.price || 0).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          to="/dashboard/record-sale"
          className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3 hover:shadow-md transition group"
        >
          <div className="p-2 bg-purple-100 rounded-xl group-hover:bg-purple-200 transition">
            <ShoppingCart size={20} className="text-purple-600" />
          </div>
          <div>
            <p className="font-semibold text-slate-900">Record New Sale</p>
            <p className="text-xs text-slate-500">Open POS screen</p>
          </div>
        </Link>

        <Link
          to="/dashboard/my-sales"
          className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3 hover:shadow-md transition group"
        >
          <div className="p-2 bg-blue-100 rounded-xl group-hover:bg-blue-200 transition">
            <TrendingUp size={20} className="text-blue-600" />
          </div>
          <div>
            <p className="font-semibold text-slate-900">My Sales History</p>
            <p className="text-xs text-slate-500">View past transactions</p>
          </div>
        </Link>

        <Link
          to="/dashboard/low-stock"
          className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3 hover:shadow-md transition group"
        >
          <div className="p-2 bg-red-100 rounded-xl group-hover:bg-red-200 transition">
            <AlertTriangle size={20} className="text-red-600" />
          </div>
          <div>
            <p className="font-semibold text-slate-900">Low Stock Items</p>
            <p className="text-xs text-slate-500">Check restock list</p>
          </div>
        </Link>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color, bg, sub }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
        </div>
        <div className={`p-3 rounded-xl ${bg}`}>
          <Icon size={22} className={color} />
        </div>
      </div>
      {sub && <p className="mt-2 text-xs text-slate-400">{sub}</p>}
    </div>
  );
}