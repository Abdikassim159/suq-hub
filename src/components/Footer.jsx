// src/components/Footer.jsx
import { Link } from "react-router-dom";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  ShoppingBag,
  ShieldCheck,
  Boxes,
  Receipt,
} from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  // ✅ Dynamic-feel: one link to browse all categories
  const categoryLinks = [
    { name: "Browse All Categories", link: "/categories" },
    { name: "New Arrivals", link: "/categories" },
  ];

  const quickLinks = [
    { name: "Home", link: "/" },
    { name: "Categories", link: "/categories" },
    { name: "Cart", link: "/cart" },
    { name: "Checkout", link: "/checkout" },
    { name: "About", link: "/about" },
    { name: "Contact", link: "/contact" },
  ];

  const systemLinks = [
    { name: "Staff Login", link: "/login" },
    { name: "Staff Dashboard", link: "/dashboard" },
    { name: "Admin Login", link: "/admin/login" },
    { name: "Admin Dashboard", link: "/admin" },
  ];

  return (
    <footer className="bg-slate-900 text-white">
      {/* Main Footer */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand Section */}
          <div className="space-y-4">
            <Link to="/" className="inline-block">
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-600">
                  <ShoppingBag className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-black tracking-tight">
                    <span className="text-purple-500">Suq</span>
                    <span className="text-white">Hub</span>
                  </h2>
                </div>
              </div>
            </Link>

            <p className="text-slate-400 text-sm leading-relaxed">
              Inventory & Sales Management System for small businesses — 
              track stock, record sales, and grow with confidence.
            </p>

            {/* Contact Info */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center gap-3 text-sm text-slate-400">
                <Phone size={16} className="text-purple-500 flex-shrink-0" />
                <span>+254 700 000 000</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-400">
                <Mail size={16} className="text-purple-500 flex-shrink-0" />
                <span>support@suqhub.com</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-400">
                <MapPin size={16} className="text-purple-500 flex-shrink-0" />
                <span>Garissa, Kenya</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-400">
                <Clock size={16} className="text-purple-500 flex-shrink-0" />
                <span>9:00 AM - 9:00 PM (Daily)</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-bold mb-4 relative inline-block">
              Quick Links
              <span className="absolute -bottom-1 left-0 h-0.5 w-8 bg-purple-500 rounded-full"></span>
            </h3>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.link}
                    className="text-slate-400 hover:text-purple-400 transition-colors duration-300 text-sm flex items-center gap-2 group"
                  >
                    <span className="w-0 group-hover:w-2 h-0.5 bg-purple-500 transition-all duration-300"></span>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Shop / System Links */}
          <div>
            <h3 className="text-lg font-bold mb-4 relative inline-block">
              System Access
              <span className="absolute -bottom-1 left-0 h-0.5 w-8 bg-purple-500 rounded-full"></span>
            </h3>
            <ul className="space-y-2">
              {systemLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.link}
                    className="text-slate-400 hover:text-purple-400 transition-colors duration-300 text-sm flex items-center gap-2 group"
                  >
                    <span className="w-0 group-hover:w-2 h-0.5 bg-purple-500 transition-all duration-300"></span>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Features / Trust */}
          <div>
            <h3 className="text-lg font-bold mb-4 relative inline-block">
              Why SuqHub
              <span className="absolute -bottom-1 left-0 h-0.5 w-8 bg-purple-500 rounded-full"></span>
            </h3>
            <ul className="space-y-2">
              <li className="text-slate-400 text-sm flex items-center gap-2">
                <Boxes size={15} className="text-purple-500 flex-shrink-0" />
                Real-time stock tracking
              </li>
              <li className="text-slate-400 text-sm flex items-center gap-2">
                <Receipt size={15} className="text-purple-500 flex-shrink-0" />
                Fast POS sales recording
              </li>
              <li className="text-slate-400 text-sm flex items-center gap-2">
                <ShieldCheck size={15} className="text-purple-500 flex-shrink-0" />
                Secure role-based access
              </li>
            </ul>

            {/* Trust Badges */}
            <div className="mt-6 pt-4 border-t border-slate-800">
              <div className="flex flex-wrap gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <ShieldCheck size={14} className="text-purple-500" />
                  <span>Secure System</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Boxes size={14} className="text-purple-500" />
                  <span>Inventory Ready</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Receipt size={14} className="text-purple-500" />
                  <span>Sales Reports</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-slate-800 bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3 text-center sm:text-left">
            <p className="text-xs text-slate-500">
              © {currentYear} SuqHub. All rights reserved. Inventory & Sales Management System.
            </p>
            <div className="flex gap-4 text-xs text-slate-500">
              <Link to="/" className="hover:text-purple-400 transition">Home</Link>
              <Link to="/categories" className="hover:text-purple-400 transition">Categories</Link>
              <Link to="/cart" className="hover:text-purple-400 transition">Cart</Link>
              <Link to="/checkout" className="hover:text-purple-400 transition">Checkout</Link>
            </div>
          </div>
        </div>
      </div>

      {/* Back to Top Button */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="fixed bottom-6 right-6 z-50 rounded-full bg-purple-600 p-3 text-white shadow-lg transition-all duration-300 hover:bg-purple-700 hover:scale-110 hover:shadow-xl opacity-70 hover:opacity-100"
        aria-label="Back to top"
      >
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
        </svg>
      </button>
    </footer>
  );
}