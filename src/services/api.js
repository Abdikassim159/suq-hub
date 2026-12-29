// src/services/api.js
import axios from "axios";

// Point to Python FastAPI backend
const API_BASE_URL = "http://localhost:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("user");
      localStorage.removeItem("isAuthenticated");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Generic CRUD
export const fetchAll = (resource) => api.get(`/${resource}`);
export const fetchById = (resource, id) => api.get(`/${resource}/${id}`);
export const create = (resource, data) => api.post(`/${resource}`, data);
export const update = (resource, id, data) => api.put(`/${resource}/${id}`, data);
export const patch = (resource, id, data) => api.patch(`/${resource}/${id}`, data);
export const remove = (resource, id) => api.delete(`/${resource}/${id}`);

// Categories API
export const categoryApi = {
  getAll: () => api.get("/categories"),
  getById: (id) => api.get(`/categories/${id}`),
  getActive: () => api.get("/categories?status=active"),
  getProducts: (categoryId) => api.get(`/products?category_id=${categoryId}`),
  create: (data) => api.post("/categories", data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  patch: (id, data) => api.patch(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
};

// Products API
export const productApi = {
  getAll: (params = {}) => api.get("/products", { params }),
  getById: (id) => api.get(`/products/${id}`),
  getActive: () => api.get("/products?status=active"),
  getByCategory: (categoryId) => api.get(`/products?category_id=${categoryId}&status=active`),
  search: (query) => api.get(`/products?q=${query}&status=active`),
  create: (data) => api.post("/products", data),
  update: (id, data) => api.put(`/products/${id}`, data),
  patch: (id, data) => api.patch(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
};

// Users API
export const userApi = {
  getAll: () => api.get("/users"),
  getById: (id) => api.get(`/users/${id}`),
  getByEmail: (email) => api.get(`/users?email=${email}`),
  create: (data) => api.post("/users", data),
  update: (id, data) => api.put(`/users/${id}`, data),
  patch: (id, data) => api.patch(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
};

// Orders API
export const orderApi = {
  getAll: () => api.get("/orders"),
  getById: (id) => api.get(`/orders/${id}`),
  getUserOrders: (userId) => api.get(`/orders?userId=${userId}`),
  create: (data) => api.post("/orders", data),
  update: (id, data) => api.put(`/orders/${id}`, data),
  patch: (id, data) => api.patch(`/orders/${id}`, data),
  delete: (id) => api.delete(`/orders/${id}`),
};

// Auth API (for login)
export const authApi = {
  login: (data) => api.post("/auth/login", data),
  register: (data) => api.post("/auth/register", data),
  me: () => api.get("/auth/me"),
};

// ==================== INVENTORY & SALES APIs ====================

// Inventory API
export const inventoryApi = {
  getAllStock: () => api.get("/inventory"),
  getLowStock: () => api.get("/inventory/low-stock"),
  getMovements: (productId = null) =>
    api.get(productId ? `/stock-movements?product_id=${productId}` : "/stock-movements"),
  addStock: (data) => api.post("/stock-movements", { ...data, type: "IN" }),
  reduceStock: (data) => api.post("/stock-movements", { ...data, type: "OUT" }),
  updateReorderLevel: (productId, level) =>
    api.patch(`/products/${productId}`, { reorder_level: level }),
};

// Sales API
export const salesApi = {
  getAllSales: (params = {}) => api.get("/sales", { params }),
  getSaleById: (id) => api.get(`/sales/${id}`),
  createSale: (saleData) => api.post("/sales", saleData),
  getSalesSummary: () => api.get("/reports/sales-summary"),
  getSalesByDateRange: (startDate, endDate) =>
    api.get(`/sales?start_date=${startDate}&end_date=${endDate}`),
};

// Cart / Wishlist kept for storefront (optional)
export const cartApi = {
  getCart: (userId) => api.get(`/cart_items?userId=${userId}`),
  addItem: (data) => api.post("/cart_items", data),
  updateItem: (id, data) => api.patch(`/cart_items/${id}`, data),
  removeItem: (id) => api.delete(`/cart_items/${id}`),
};

export const wishlistApi = {
  getWishlist: (userId) => api.get(`/wishlists?userId=${userId}`),
  addItem: (data) => api.post("/wishlists", data),
  removeItem: (id) => api.delete(`/wishlists/${id}`),
};

// Dashboard Stats (legacy)
export const dashboardApi = {
  getStats: async () => {
    const [users, products, sales] = await Promise.all([
      api.get("/users"),
      api.get("/products"),
      api.get("/sales"),
    ]);
    return {
      totalUsers: users.data.length,
      totalProducts: products.data.length,
      totalSales: sales.data.length,
      totalRevenue: sales.data.reduce((s, x) => s + (x.total || 0), 0),
    };
  },
  getRecentSales: (limit = 5) => api.get(`/sales?_sort=date&_order=desc&_limit=${limit}`),
};

// Settings
export const settingsApi = {
  getSettings: () => api.get("/settings"),
  updateSettings: (data) => api.put("/settings", data),
};

// Legacy helpers (kept in case old files import them)
export const sellerApi = { getAll: () => api.get("/sellers") };
export const adminApi = { getAll: () => api.get("/admins") };
export const reviewApi = { getAll: () => api.get("/reviews") };
export const paymentApi = { getAll: () => api.get("/payments") };
export const reportApi = { getAll: () => api.get("/reports") };

export const query = (resource, filters = {}, options = {}) => {
  const params = new URLSearchParams();
  Object.keys(filters).forEach((k) => {
    if (filters[k] !== undefined && filters[k] !== null && filters[k] !== "")
      params.append(k, filters[k]);
  });
  if (options.page) params.append("_page", options.page);
  if (options.limit) params.append("_limit", options.limit);
  if (options.sortBy) params.append("_sort", options.sortBy);
  if (options.order) params.append("_order", options.order);
  if (options.embed) params.append("_embed", options.embed);
  return api.get(`/${resource}?${params.toString()}`);
};

export const buildQuery = (params) => {
  const sp = new URLSearchParams();
  Object.keys(params).forEach((k) => {
    if (params[k] !== undefined && params[k] !== null && params[k] !== "")
      sp.append(k, params[k]);
  });
  return sp.toString();
};

export default api;