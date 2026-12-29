import "./App.css";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./components/Home";
import Login from "./components/Login";
import Signup from "./components/Signup";
import CategoriesPage from "./components/CategoriesPage";
import Cart from "./components/Cart";
import Services from "./components/Services";

import Contact from "./components/Contact";
import About from "./components/About";

// Admin Imports
import AdminLogin from "./admin/pages/AdminLogin";
import AdminDashboard from "./admin/layouts/AdminDashboard";
import DashboardOverview from "./admin/pages/DashboardOverview";
import ManageCategories from "./admin/pages/ManageCategories";
import ManageProducts from "./admin/pages/ManageProducts";
import ManageUsers from "./admin/pages/ManageUsers";
import ManageOrders from "./admin/pages/ManageOrders";
import ManageReports from "./admin/pages/ManageReports";
import ManagePayments from "./admin/pages/ManagePayments";
import ManageReviews from "./admin/pages/ManageReviews";
import AdminSettings from "./admin/pages/AdminSettings";
import ManageSupport from "./admin/pages/ManageSupport";
import ManageMessages from "./admin/pages/ManageMessages";

// --- NEW INVENTORY & SALES IMPORTS ---
import ManageInventory from "./admin/pages/ManageInventory";
import RecordSale from "./admin/pages/RecordSale";
import SalesHistory from "./admin/pages/SalesHistory";
import InventoryReports from "./admin/pages/InventoryReports";

// User Dashboard Import
import UserDashboard from "./users/layout/UserDashboard";

function PublicLayout() {
  return (
    <>
      <Navbar />
      <main className="pt-20">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

function SimpleLayout() {
  return (
    <>
      <Navbar />
      <main className="pt-20">
        <Outlet />
      </main>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/services" element={<Services />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          
        </Route>

        <Route element={<SimpleLayout />}>
          <Route path="/cart" element={<Cart />} />
          
        </Route>

        {/* Auth Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Admin Dashboard Routes */}
        <Route path="/admin" element={<AdminDashboard />}>
          <Route index element={<DashboardOverview />} />
          
          {/* Core Inventory & Sales Routes */}
          <Route path="inventory" element={<ManageInventory />} />
          <Route path="record-sale" element={<RecordSale />} />
          <Route path="sales-history" element={<SalesHistory />} />
          <Route path="reports" element={<InventoryReports />} />

          {/* Existing Management Routes */}
          <Route path="categories" element={<ManageCategories />} />
          <Route path="products" element={<ManageProducts />} />
          <Route path="users" element={<ManageUsers />} />
          <Route path="orders" element={<ManageOrders />} />
          <Route path="payments" element={<ManagePayments />} />
          <Route path="reviews" element={<ManageReviews />} />
          <Route path="messages" element={<ManageMessages />} />
          <Route path="support" element={<ManageSupport />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>

        {/* User Dashboard Route */}
        <Route path="/dashboard/*" element={<UserDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;