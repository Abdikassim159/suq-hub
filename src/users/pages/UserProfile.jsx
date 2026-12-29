// src/users/pages/UserProfile.jsx
import { useState, useEffect, useRef, useMemo } from "react";
import {
  User, Mail, Phone, MapPin, Edit, Save, X, Camera, Lock,
  CheckCircle, AlertCircle, Briefcase, Receipt, DollarSign, Calendar,
} from "lucide-react";
import { userApi, salesApi } from "../../services/api";

export default function UserProfile() {
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [sales, setSales] = useState([]);
  const fileInputRef = useRef(null);

  const [passwordData, setPasswordData] = useState({
    currentPassword: "", newPassword: "", confirmPassword: "",
  });
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  const [formData, setFormData] = useState({
    firstName: "", lastName: "", email: "", phone: "",
    address: "", city: "", postalCode: "", country: "Kenya",
  });

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      try {
        const parsed = JSON.parse(userData);
        setUser(parsed);
        setFormData({
          firstName: parsed.firstName || parsed.name?.split(" ")[0] || "",
          lastName: parsed.lastName || parsed.name?.split(" ").slice(1).join(" ") || "",
          email: parsed.email || "",
          phone: parsed.phone || "",
          address: parsed.address || "",
          city: parsed.city || "",
          postalCode: parsed.postalCode || "",
          country: parsed.country || "Kenya",
        });
        const savedImage = localStorage.getItem(`profile_image_${parsed.id}`);
        if (savedImage) setProfileImage(savedImage);
      } catch (e) {
        console.error("Failed to parse user data:", e);
      }
    }
    // Fetch sales for staff stats
    salesApi.getAllSales().then(r => setSales(r.data)).catch(() => {});
    setLoading(false);
  }, []);

  // Stats derived from sales for this staff (cashier)
  const stats = useMemo(() => {
    const mySales = sales.filter(
      (s) =>
        (s.cashier || "").toLowerCase() ===
        (user?.firstName || user?.name || "").toLowerCase() ||
        s.staff_id === user?.id
    );
    const revenue = mySales.reduce((n, s) => n + (s.total || 0), 0);
    return {
      totalSales: mySales.length,
      totalRevenue: revenue,
      avgSale: mySales.length ? revenue / mySales.length : 0,
    };
  }, [sales, user]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
    setPasswordError(""); setPasswordSuccess("");
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return alert("Image size should be less than 2MB");
    if (!file.type.startsWith("image/")) return alert("Please upload an image file");
    const reader = new FileReader();
    reader.onloadend = () => {
      setProfileImage(reader.result);
      if (user?.id) localStorage.setItem(`profile_image_${user.id}`, reader.result);
    };
    reader.readAsDataURL(file);
  };

  const removeProfileImage = () => {
    if (confirm("Remove your profile picture?")) {
      setProfileImage(null);
      if (user?.id) localStorage.removeItem(`profile_image_${user.id}`);
    }
  };

  const updatePassword = async () => {
    setPasswordError(""); setPasswordSuccess("");
    if (passwordData.newPassword !== passwordData.confirmPassword)
      return setPasswordError("New passwords do not match");
    if (passwordData.newPassword.length < 6)
      return setPasswordError("Password must be at least 6 characters");

    try {
      await userApi.patch(user.id, { password: passwordData.newPassword });
      setPasswordSuccess("Password updated successfully!");
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setTimeout(() => { setShowPasswordModal(false); setPasswordSuccess(""); }, 2000);
    } catch {
      setPasswordError("Failed to update password. Please try again.");
    }
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      const payload = { ...formData, name: `${formData.firstName} ${formData.lastName}`.trim() };
      const res = await userApi.patch(user.id, payload);
      const updated = res.data || { ...user, ...payload };
      localStorage.setItem("user", JSON.stringify(updated));
      setUser(updated);
      setIsEditing(false);
      alert("Profile updated successfully!");
    } catch {
      alert("Failed to update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const cancelEdit = () => {
    setFormData({
      firstName: user?.firstName || user?.name?.split(" ")[0] || "",
      lastName: user?.lastName || user?.name?.split(" ").slice(1).join(" ") || "",
      email: user?.email || "",
      phone: user?.phone || "",
      address: user?.address || "",
      city: user?.city || "",
      postalCode: user?.postalCode || "",
      country: user?.country || "Kenya",
    });
    setIsEditing(false);
  };

  const getInitials = () => {
    const first = formData.firstName?.charAt(0) || "";
    const last = formData.lastName?.charAt(0) || "";
    return (first + last).toUpperCase() || "S";
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />

      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-xl">
              <User size={24} className="text-purple-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Staff Profile</h1>
              <p className="text-sm text-slate-500 mt-1">
                Manage your account information and login password
              </p>
            </div>
          </div>
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700 transition"
            >
              <Edit size={16} /> Edit Profile
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={cancelEdit}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <X size={16} /> Cancel
              </button>
              <button
                onClick={saveProfile}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-70"
              >
                {saving ? "Saving..." : <><Save size={16} /> Save Changes</>}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Avatar card */}
        <div className="md:col-span-1">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm sticky top-24">
            <div className="text-center">
              <div className="relative inline-block group">
                {profileImage ? (
                  <img
                    src={profileImage}
                    alt="Profile"
                    className="w-32 h-32 rounded-full object-cover mx-auto shadow-lg border-4 border-purple-100"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center mx-auto shadow-lg">
                    <span className="text-4xl font-black text-white">{getInitials()}</span>
                  </div>
                )}
                <button
                  onClick={() => fileInputRef.current.click()}
                  className="absolute bottom-0 right-0 p-2 bg-white rounded-full shadow-md border border-slate-200 hover:bg-purple-50 transition"
                >
                  <Camera size={16} className="text-purple-600" />
                </button>
                {profileImage && (
                  <button
                    onClick={removeProfileImage}
                    className="absolute -top-2 -right-2 p-1 bg-red-500 rounded-full shadow-md hover:bg-red-600"
                    title="Remove picture"
                  >
                    <X size={12} className="text-white" />
                  </button>
                )}
              </div>
              <h2 className="mt-4 text-xl font-bold text-slate-900">
                {formData.firstName} {formData.lastName || user?.name}
              </h2>
              <p className="text-sm text-purple-600 font-medium">Staff / Cashier</p>
              <p className="text-xs text-slate-500 mt-1">
                Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}
              </p>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-200 space-y-2">
              <button
                onClick={() => setShowPasswordModal(true)}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-purple-50 hover:text-purple-600 transition"
              >
                <Lock size={16} /> Change Password
              </button>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Personal Information</h3>
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="First Name" name="firstName" value={formData.firstName} onChange={handleChange} disabled={!isEditing} />
              <Field label="Last Name" name="lastName" value={formData.lastName} onChange={handleChange} disabled={!isEditing} />
              <Field label="Email Address" name="email" type="email" value={formData.email} onChange={handleChange} disabled={!isEditing} icon={Mail} />
              <Field label="Phone Number" name="phone" type="tel" value={formData.phone} onChange={handleChange} disabled={!isEditing} icon={Phone} />
              <div className="md:col-span-2">
                <Field label="Address" name="address" value={formData.address} onChange={handleChange} disabled={!isEditing} placeholder="Street address" icon={MapPin} />
              </div>
              <Field label="City" name="city" value={formData.city} onChange={handleChange} disabled={!isEditing} />
              <Field label="Postal Code" name="postalCode" value={formData.postalCode} onChange={handleChange} disabled={!isEditing} />
              <Field label="Country" name="country" value={formData.country} onChange={handleChange} disabled={!isEditing} />
            </div>
          </div>

          {/* Staff stats */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-4">My Activity</h3>
            <div className="grid grid-cols-3 gap-4">
              <Stat icon={Receipt} label="Sales Made" value={stats.totalSales} color="text-blue-600" bg="bg-blue-50" />
              <Stat icon={DollarSign} label="Revenue" value={`KSh ${stats.totalRevenue.toLocaleString()}`} color="text-emerald-600" bg="bg-emerald-50" />
              <Stat icon={Briefcase} label="Avg Sale" value={`KSh ${Math.round(stats.avgSale).toLocaleString()}`} color="text-purple-600" bg="bg-purple-50" />
            </div>
          </div>
        </div>
      </div>

      {/* Password Modal */}
      {showPasswordModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setShowPasswordModal(false)}
        >
          <div className="relative max-w-md w-full bg-white rounded-2xl shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setShowPasswordModal(false)}
              className="absolute right-4 top-4 z-10 rounded-full bg-white p-2 shadow-lg hover:bg-slate-100"
            >
              <X size={20} />
            </button>

            <div className="p-6">
              <div className="text-center mb-4">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Lock size={28} className="text-purple-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Change Password</h3>
                <p className="text-sm text-slate-500 mt-1">Enter your new password below</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Current Password</label>
                  <input
                    type="password" name="currentPassword" value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-400"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">New Password</label>
                  <input
                    type="password" name="newPassword" value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-400"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Confirm New Password</label>
                  <input
                    type="password" name="confirmPassword" value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-400"
                  />
                </div>

                {passwordError && (
                  <div className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-600">
                    <AlertCircle size={16} /> {passwordError}
                  </div>
                )}
                {passwordSuccess && (
                  <div className="flex items-center gap-2 rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-green-600">
                    <CheckCircle size={16} /> {passwordSuccess}
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setShowPasswordModal(false)}
                    className="flex-1 rounded-lg border border-slate-200 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={updatePassword}
                    className="flex-1 rounded-lg bg-purple-600 py-2 text-sm font-semibold text-white hover:bg-purple-700"
                  >
                    Update Password
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, name, value, onChange, disabled, type = "text", placeholder, icon: Icon }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-1">{label}</label>
      <div className="relative">
        {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />}
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          placeholder={placeholder}
          className={`w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-400 ${Icon ? "pl-9" : ""} ${
            disabled ? "bg-slate-50 text-slate-500" : "bg-white"
          }`}
        />
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value, color, bg }) {
  return (
    <div className="rounded-xl border border-slate-200 p-4 text-center">
      <div className={`w-fit mx-auto p-2 rounded-lg ${bg}`}>
        <Icon className={`w-5 h-5 ${color}`} />
      </div>
      <p className="mt-2 text-lg font-bold text-slate-900">{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}