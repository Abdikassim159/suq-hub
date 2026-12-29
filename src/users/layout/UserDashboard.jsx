// src/users/layout/UserDashboard.jsx
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Receipt, History, AlertTriangle, User, Bell, Search,
  Menu, X, LogOut, ChevronLeft, ChevronRight, ShieldCheck,
} from "lucide-react";
import { useMemo, useState, useEffect } from "react";
import { inventoryApi } from "../../services/api";

function UserDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [lowStockCount, setLowStockCount] = useState(0);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) setSidebarOpen(false);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const currentUser = useMemo(() => {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : null;
  }, []);

  useEffect(() => {
    const isAuthenticated = localStorage.getItem("isAuthenticated");
    if (!isAuthenticated || !currentUser) navigate("/login");
  }, [currentUser, navigate]);

  useEffect(() => {
    inventoryApi.getLowStock()
      .then(r => setLowStockCount(r.data.length))
      .catch(() => setLowStockCount(0));
  }, []);

  const navItems = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard, end: true },
    { name: "Record Sale", path: "/dashboard/record-sale", icon: Receipt },
    { name: "My Sales", path: "/dashboard/my-sales", icon: History },
    { name: "Low Stock", path: "/dashboard/low-stock", icon: AlertTriangle, badge: lowStockCount },
    { name: "Profile", path: "/dashboard/profile", icon: User },
  ];

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("loginTime");
    localStorage.removeItem("token");
    navigate("/");
  };

  const pageTitle = useMemo(() => {
    if (location.pathname === "/dashboard") return "Staff Dashboard";
    if (location.pathname.includes("/record-sale")) return "Record Sale";
    if (location.pathname.includes("/my-sales")) return "My Sales";
    if (location.pathname.includes("/low-stock")) return "Low Stock Alerts";
    if (location.pathname.includes("/profile")) return "Profile Settings";
    return "Staff Dashboard";
  }, [location.pathname]);

  const userName = currentUser
    ? `${currentUser.firstName || ""} ${currentUser.lastName || ""}`.trim() ||
      currentUser.name || "SuqHub Staff"
    : "SuqHub Staff";
  const userEmail = currentUser?.email || "staff@suqhub.com";

  const sidebarWidth = isCollapsed && !isMobile ? "w-20" : "w-72";
  const mainMargin = isCollapsed && !isMobile ? "md:ml-20" : "md:ml-72";

  return (
    <div className="min-h-screen bg-slate-100">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen flex-col bg-slate-950 text-white transition-all duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 ${sidebarWidth}`}
      >
        <div className="flex-shrink-0 border-b border-white/10 px-4 py-6">
          <div className="flex items-center justify-between">
            {(!isCollapsed || isMobile) && (
              <div>
                <h1 className="text-3xl font-black tracking-tight">
                  <span className="text-purple-500">Suq</span>Hub
                </h1>
                <p className="mt-1 text-sm text-slate-400">Staff Dashboard</p>
              </div>
            )}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="hidden lg:flex rounded-xl p-2 text-slate-300 transition hover:bg-white/10"
              >
                {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
              </button>
              <button
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden rounded-xl p-2 text-slate-300 transition hover:bg-white/10"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* NAVIGATION */}
        <div className="flex-1 overflow-y-auto px-3 py-6">
          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  end={item.end}
                  onClick={() => isMobile && setSidebarOpen(false)}
                  title={isCollapsed && !isMobile ? item.name : ""}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-all duration-300 ${
                      isActive
                        ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-xl shadow-purple-900/30"
                        : "text-slate-300 hover:bg-white/10 hover:text-white"
                    } ${isCollapsed && !isMobile ? "justify-center" : ""}`
                  }
                >
                  <Icon size={20} />
                  {(!isCollapsed || isMobile) && (
                    <span className="flex-1">{item.name}</span>
                  )}
                  {(!isCollapsed || isMobile) && item.badge > 0 && (
                    <span className="rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* USER INFO & LOGOUT */}
        <div className="flex-shrink-0 border-t border-white/10 p-4">
          {(!isCollapsed || isMobile) && (
            <div className="mb-4 rounded-2xl bg-white/5 p-4">
              <p className="text-xs uppercase tracking-wider text-slate-400">
                Logged in as
              </p>
              <p className="mt-1 font-semibold text-white truncate">{userName}</p>
              <p className="text-xs text-slate-400 truncate">{userEmail}</p>
              <p className="text-xs text-purple-400 mt-1">Staff</p>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500 hover:text-white"
          >
            <LogOut size={18} />
            {(!isCollapsed || isMobile) && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className={`transition-all duration-300 ${mainMargin}`}>
        <div className="flex min-h-screen flex-col">
          {/* TOPBAR */}
          <header className="sticky top-0 z-30 bg-white shadow-sm">
            <div className="px-4 py-4 lg:px-6 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600"
                >
                  <Menu size={18} />
                </button>
                <div>
                  <h2 className="text-lg md:text-xl font-bold text-slate-900">
                    {pageTitle}
                  </h2>
                  <p className="text-xs md:text-sm text-slate-500">
                    Welcome back, {userName.split(" ")[0]}!
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="relative hidden md:block">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search..."
                    className="h-10 w-56 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none focus:border-purple-400 focus:bg-white"
                  />
                </div>

                <button
                  onClick={() => navigate("/dashboard/low-stock")}
                  className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:border-purple-300 hover:text-purple-600 transition"
                >
                  <Bell size={18} />
                  {lowStockCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                      {lowStockCount}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </header>

          {/* PAGE */}
          <main className="flex-1 px-4 py-6 lg:px-6">
            <Outlet />
          </main>

          {/* FOOTER */}
          <footer className="border-t border-slate-200 bg-white px-4 py-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs sm:text-sm text-slate-500">
              <p>© 2026 SuqHub — Inventory & Sales System</p>
              <p className="flex items-center gap-2">
                <ShieldCheck size={14} /> Staff Panel • v1.0
              </p>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}

export default UserDashboard;