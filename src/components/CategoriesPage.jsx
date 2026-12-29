// src/components/CategoriesPage.jsx
import { useEffect, useMemo, useState } from "react";
import {
  Search, ArrowLeft, ChevronRight, Headphones, FlaskConical, Sofa, Shirt,
  Laptop, Gamepad2, Baby, Dumbbell, ShoppingBasket, Car, BookOpen, Flower2,
  Package, X, Plus, Minus, ShoppingCart, Star, MessageSquare, Heart, ChevronDown,
} from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { productApi, reviewApi, orderApi, wishlistApi } from "../services/api";

export default function CategoriesPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [activeCategory, setActiveCategory] = useState("Electronics");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [cart, setCart] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [wishlist, setWishlist] = useState([]);
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [user, setUser] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [userOrders, setUserOrders] = useState([]);
  const [canReview, setCanReview] = useState(false);
  const [wishlistMessage, setWishlistMessage] = useState(null);
  const [loadingWishlist, setLoadingWishlist] = useState(false);
  const [cartMessage, setCartMessage] = useState(null);
  const [showAllProducts, setShowAllProducts] = useState(false);

  const INITIAL_DISPLAY_COUNT = 8;

  // ✅ Read ?category and ?search from URL
  useEffect(() => {
    const cat = searchParams.get("category");
    const q = searchParams.get("search");
    if (cat) {
      // try to match a category in our list (case-insensitive)
      const match = categories.find(
        (c) => c.name.toLowerCase() === cat.toLowerCase() ||
               c.name.toLowerCase().replace(/ & /g, "-").replace(/ /g, "-") === cat.toLowerCase()
      );
      if (match) setActiveCategory(match.name);
    }
    if (q) setSearchTerm(q);
    // eslint-disable-next-line
  }, [searchParams]);

  // Load user
  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      try { setUser(JSON.parse(userData)); } catch {}
    }
  }, []);

  // Load cart from localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      try {
        const parsedCart = JSON.parse(savedCart);
        setCart(parsedCart);
        setCartCount(parsedCart.reduce((sum, item) => sum + item.quantity, 0));
      } catch {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
    setCartCount(cart.reduce((sum, item) => sum + item.quantity, 0));
  }, [cart]);

  useEffect(() => { setShowAllProducts(false); }, [activeCategory, searchTerm]);

  useEffect(() => { loadWishlist(); }, [user]); // eslint-disable-line

  const loadWishlist = async () => {
    setLoadingWishlist(true);
    if (user && user.id) {
      try {
        const res = await wishlistApi.getWishlist(user.id);
        const wishlistItems = res.data;
        const enriched = await Promise.all(
          wishlistItems.map(async (item) => {
            try {
              const productRes = await productApi.getById(item.productId);
              const product = productRes.data;
              return {
                id: item.id,
                productId: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                category: product.category,
                addedAt: item.createdAt,
              };
            } catch { return null; }
          })
        );
        const valid = enriched.filter(Boolean);
        setWishlist(valid);
        setWishlistIds(new Set(valid.map((item) => item.productId)));
      } catch (err) {
        console.error("Failed to load wishlist:", err);
      }
    } else {
      const saved = localStorage.getItem("public_wishlist");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setWishlist(parsed);
          setWishlistIds(new Set(parsed.map((i) => i.id)));
        } catch {}
      }
    }
    setLoadingWishlist(false);
  };

  // Fetch products/reviews/user orders
  useEffect(() => {
    fetchProducts();
    fetchReviews();
    if (user) fetchUserOrders();
  }, [user]);

  const fetchProducts = async () => {
    try {
      const res = await productApi.getAll();
      setProducts(res.data);
    } catch (err) { console.error("Failed to fetch products:", err); }
  };

  const fetchReviews = async () => {
    try {
      const res = await reviewApi.getAll();
      setReviews(res.data);
    } catch (err) { console.error("Failed to fetch reviews:", err); }
  };

  const fetchUserOrders = async () => {
    try {
      const res = await orderApi.getAll();
      const userOrdersList = res.data.filter(
        (order) => order.customerEmail === user.email || order.userId === user.id
      );
      setUserOrders(userOrdersList);
    } catch (err) { console.error("Failed to fetch orders:", err); }
  };

  const categories = [
    { name: "Electronics", icon: Headphones },
    { name: "Health & Beauty", icon: FlaskConical },
    { name: "Home & Living", icon: Sofa },
    { name: "Fashion", icon: Shirt },
    { name: "Computing", icon: Laptop },
    { name: "Gaming", icon: Gamepad2 },
    { name: "Baby Products", icon: Baby },
    { name: "Sports & Outdoors", icon: Dumbbell },
    { name: "Supermarket", icon: ShoppingBasket },
    { name: "Automotive", icon: Car },
    { name: "Books & Stationery", icon: BookOpen },
    { name: "Garden & Outdoor", icon: Flower2 },
  ];

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory = product.category?.toLowerCase() === activeCategory.toLowerCase();
      const matchesSearch = product.name?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch && (product.status === "active" || product.status === undefined);
    });
  }, [products, activeCategory, searchTerm]);

  const displayedProducts = useMemo(() => {
    if (showAllProducts || filteredProducts.length <= INITIAL_DISPLAY_COUNT) return filteredProducts;
    return filteredProducts.slice(0, INITIAL_DISPLAY_COUNT);
  }, [filteredProducts, showAllProducts]);

  const productReviews = useMemo(() => {
    if (!selectedProduct) return [];
    return reviews.filter(
      (r) => r.productId === selectedProduct.id && r.status === "approved"
    );
  }, [reviews, selectedProduct]);

  const checkCanReview = (product) => {
    if (!user) return false;
    const already = reviews.some(
      (r) => r.productId === product.id && r.userEmail === user.email
    );
    if (already) return false;
    return userOrders.some((order) =>
      order.items?.some((item) => item.productId === product.id || item.id === product.id)
    );
  };

  const openModal = (product) => {
    setSelectedProduct(product);
    setQuantity(1);
    if (user) setCanReview(checkCanReview(product));
  };

  const closeModal = () => {
    setSelectedProduct(null);
    setQuantity(1);
    setShowReviewModal(false);
    setReviewRating(5);
    setReviewComment("");
  };

  const handleQuantityChange = (newQuantity) => {
    if (!selectedProduct) return;
    const stock = selectedProduct.stock || 1;
    setQuantity(Math.min(Math.max(1, newQuantity), stock));
  };

  const addToCart = () => {
    if (!selectedProduct) return;
    const stock = selectedProduct.stock || 1;
    if (quantity > stock) return alert(`Only ${stock} item(s) available in stock.`);
    if (stock === 0) return alert("This product is out of stock.");

    const currentCart = JSON.parse(localStorage.getItem("cart") || "[]");
    const idx = currentCart.findIndex((i) => i.id === selectedProduct.id);

    let updatedCart;
    if (idx !== -1) {
      const existing = currentCart[idx];
      const newQty = existing.quantity + quantity;
      if (newQty > stock) {
        return alert(`You already have ${existing.quantity} in cart. Only ${stock - existing.quantity} more can be added.`);
      }
      updatedCart = [...currentCart];
      updatedCart[idx] = { ...existing, quantity: newQty };
    } else {
      updatedCart = [
        ...currentCart,
        {
          id: selectedProduct.id,
          name: selectedProduct.name,
          price: selectedProduct.price,
          image: selectedProduct.image,
          category: selectedProduct.category,
          quantity,
        },
      ];
    }
    localStorage.setItem("cart", JSON.stringify(updatedCart));
    setCart(updatedCart);
    setCartMessage({ type: "success", text: `✓ Added ${quantity} x ${selectedProduct.name} to cart!` });
    setTimeout(() => setCartMessage(null), 2000);
    closeModal();
  };

  const removeFromWishlist = async (product, e) => {
    e.stopPropagation();
    if (user && user.id) {
      try {
        const item = wishlist.find((i) => i.productId === product.id);
        if (item) await wishlistApi.removeItem(item.id);
        setWishlist((prev) => prev.filter((i) => i.productId !== product.id));
        setWishlistIds((prev) => { const s = new Set(prev); s.delete(product.id); return s; });
        setWishlistMessage({ type: "info", text: `✓ Removed "${product.name}" from wishlist` });
        setTimeout(() => setWishlistMessage(null), 2000);
      } catch (err) { console.error("Failed to remove from wishlist:", err); }
    } else {
      const current = JSON.parse(localStorage.getItem("public_wishlist") || "[]");
      const updated = current.filter((i) => i.id !== product.id);
      setWishlist(updated);
      setWishlistIds((prev) => { const s = new Set(prev); s.delete(product.id); return s; });
      localStorage.setItem("public_wishlist", JSON.stringify(updated));
      setWishlistMessage({ type: "info", text: `✓ Removed "${product.name}" from wishlist` });
      setTimeout(() => setWishlistMessage(null), 2000);
    }
  };

  const addToWishlist = async (product, e) => {
    e.stopPropagation();
    if (wishlistIds.has(product.id)) return removeFromWishlist(product, e);

    if (user && user.id) {
      setLoadingWishlist(true);
      try {
        await wishlistApi.addItem({
          id: Date.now(),
          userId: user.id,
          productId: product.id,
          createdAt: new Date().toISOString(),
        });
        const wishlistItem = {
          id: Date.now(),
          productId: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          category: product.category,
          addedAt: new Date().toISOString(),
        };
        setWishlist((prev) => [...prev, wishlistItem]);
        setWishlistIds((prev) => new Set([...prev, product.id]));
        setWishlistMessage({ type: "success", text: `❤️ "${product.name}" added to wishlist!` });
        setTimeout(() => setWishlistMessage(null), 2000);
      } catch (err) {
        console.error("Failed to add to wishlist:", err);
        setWishlistMessage({ type: "error", text: "Failed to add to wishlist." });
        setTimeout(() => setWishlistMessage(null), 2000);
      } finally { setLoadingWishlist(false); }
    } else {
      const wishlistItem = {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        category: product.category,
        rating: product.rating || 4.5,
        reviews: product.reviews || 0,
        stock: product.stock || 10,
        addedAt: new Date().toISOString(),
      };
      const updated = [...wishlist, wishlistItem];
      setWishlist(updated);
      setWishlistIds(new Set([...wishlistIds, product.id]));
      localStorage.setItem("public_wishlist", JSON.stringify(updated));
      setWishlistMessage({ type: "success", text: `❤️ "${product.name}" added to wishlist!` });
      setTimeout(() => setWishlistMessage(null), 2000);
    }
  };

  const submitReview = async () => {
    if (!user) return alert("Please login to leave a review.");
    if (!reviewComment.trim()) return alert("Please enter a review comment.");

    const reviewData = {
      id: `rev_${Date.now()}`,
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      userId: user.id,
      userEmail: user.email,
      userName: `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email,
      rating: reviewRating,
      comment: reviewComment,
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    try {
      await reviewApi.create(reviewData);
      alert("Review submitted! It will appear after admin approval.");
      setShowReviewModal(false);
      setReviewRating(5);
      setReviewComment("");
      await fetchReviews();
      setCanReview(false);
    } catch (err) {
      console.error(err);
      alert("Failed to submit review. Please try again.");
    }
  };

  const getRatingStars = (rating, size = 14) => (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} size={size} className={star <= rating ? "fill-yellow-400 text-yellow-400" : "text-slate-300"} />
      ))}
    </div>
  );

  const getAverageRating = (productId) => {
    const list = reviews.filter((r) => r.productId === productId && r.status === "approved");
    if (!list.length) return null;
    return (list.reduce((s, r) => s + r.rating, 0) / list.length).toFixed(1);
  };

  const isOutOfStock = (p) => !p.stock || p.stock === 0;

  return (
    <main className="min-h-screen bg-slate-50 pt-20">
      {wishlistMessage && (
        <div className={`fixed top-24 right-5 z-50 px-4 py-2 rounded-lg shadow-lg ${
          wishlistMessage.type === "success" ? "bg-green-500 text-white" :
          wishlistMessage.type === "error" ? "bg-red-500 text-white" : "bg-blue-500 text-white"
        }`}>
          {wishlistMessage.text}
        </div>
      )}
      {cartMessage && (
        <div className="fixed top-24 right-5 z-50 px-4 py-2 rounded-lg shadow-lg bg-green-500 text-white flex items-center gap-2 animate-bounce">
          <ShoppingCart size={14} /> {cartMessage.text}
        </div>
      )}

      {/* Fixed Header */}
      <header className="fixed top-0 left-0 right-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xl shadow-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-5">
          <Link to="/" className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-900 shadow-sm ring-1 ring-slate-200 hover:text-purple-600 transition">
            <ArrowLeft size={18} />
          </Link>

          <div className="flex flex-1 items-center rounded-full border border-slate-200 bg-slate-100 px-4 py-2">
            <Search className="text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search products on SuqHub..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="ml-3 w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
            />
          </div>

          <button
            onClick={() => navigate("/wishlist")}
            className="relative p-2 rounded-full hover:bg-purple-50 transition"
          >
            <Heart size={20} className="text-slate-600 hover:text-purple-600 transition" />
            {wishlist.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-purple-600 text-[10px] font-bold text-white">
                {wishlist.length}
              </span>
            )}
          </button>

          <button onClick={() => navigate("/cart")} className="relative p-2 rounded-full hover:bg-purple-50 transition">
            <ShoppingCart size={20} className="text-slate-600 hover:text-purple-600 transition" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-purple-600 text-[10px] font-bold text-white">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
            {cartMessage && (
              <span className="absolute -bottom-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </span>
            )}
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-7xl grid grid-cols-[260px_1fr] gap-6 px-5 py-6">
        {/* Sidebar */}
        <aside className="sticky top-24 h-[calc(100vh-6rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          {categories.map((category) => {
            const Icon = category.icon;
            const isActive = activeCategory === category.name;
            return (
              <button
                key={category.name}
                onClick={() => setActiveCategory(category.name)}
                className={`flex w-full items-center gap-3 border-b border-slate-100 px-5 py-4 text-left transition ${
                  isActive
                    ? "border-l-4 border-l-purple-600 bg-purple-50 text-purple-700"
                    : "text-slate-700 hover:bg-slate-50 hover:text-purple-600"
                }`}
              >
                <Icon size={18} />
                <span className="text-sm font-semibold">{category.name}</span>
              </button>
            );
          })}
        </aside>

        {/* Grid */}
        <div className="space-y-6">
          {searchTerm && (
            <div className="rounded-xl bg-white p-4 shadow-sm border border-slate-200">
              <p className="text-sm text-slate-600">
                Showing results for: <span className="font-semibold text-purple-600">"{searchTerm}"</span>
                {filteredProducts.length === 0 ? " - No products found" : ` (${filteredProducts.length} products)`}
              </p>
            </div>
          )}

          {filteredProducts.length === 0 ? (
            <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
              <Package size={52} className="text-purple-500" />
              <h2 className="mt-5 text-2xl font-black text-slate-900">No products found</h2>
              <p className="mt-2 max-w-md text-slate-500">
                {searchTerm
                  ? `No products matching "${searchTerm}" in ${activeCategory}. Try a different search term.`
                  : `Products in ${activeCategory} will appear here.`}
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-black text-slate-950">{activeCategory}</h2>
                  {searchTerm && (
                    <p className="text-sm text-slate-500 mt-1">
                      {filteredProducts.length} product{filteredProducts.length !== 1 ? "s" : ""} found
                    </p>
                  )}
                </div>
                {filteredProducts.length > INITIAL_DISPLAY_COUNT && !showAllProducts && (
                  <button onClick={() => setShowAllProducts(true)} className="flex items-center gap-1 text-sm font-black text-purple-600 hover:text-purple-700 transition">
                    See All ({filteredProducts.length}) <ChevronRight size={16} />
                  </button>
                )}
                {showAllProducts && filteredProducts.length > INITIAL_DISPLAY_COUNT && (
                  <button onClick={() => setShowAllProducts(false)} className="flex items-center gap-1 text-sm font-black text-purple-600 hover:text-purple-700 transition">
                    Show Less <ChevronDown size={16} />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
                {displayedProducts.map((product) => {
                  const avgRating = getAverageRating(product.id);
                  const isInWishlist = wishlistIds.has(product.id);
                  return (
                    <div
                      key={product.id}
                      className={`group relative cursor-pointer text-center ${isOutOfStock(product) ? "opacity-50" : ""}`}
                      onClick={() => !isOutOfStock(product) && openModal(product)}
                    >
                      <button
                        onClick={(e) => addToWishlist(product, e)}
                        disabled={loadingWishlist}
                        className="absolute top-2 right-2 z-10 p-1.5 rounded-full bg-white/80 backdrop-blur-sm shadow-sm hover:bg-white transition disabled:opacity-50"
                      >
                        <Heart size={16} className={isInWishlist ? "fill-red-500 text-red-500" : "text-slate-500 hover:text-red-500"} />
                      </button>

                      <div className="overflow-hidden rounded-xl bg-slate-50 p-3">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-32 w-full object-contain transition duration-500 group-hover:scale-110"
                        />
                      </div>
                      <h3 className="mt-3 text-sm font-bold text-slate-800 line-clamp-2">{product.name}</h3>
                      <p className="mt-1 text-sm font-black text-purple-600">KSh {product.price?.toLocaleString()}</p>
                      {product.oldPrice && (
                        <p className="text-xs text-slate-400 line-through">KSh {product.oldPrice?.toLocaleString()}</p>
                      )}
                      {avgRating && (
                        <div className="flex items-center justify-center gap-1 mt-1">
                          {getRatingStars(parseFloat(avgRating), 10)}
                          <span className="text-[10px] text-slate-500">({avgRating})</span>
                        </div>
                      )}
                      {isOutOfStock(product) && <p className="text-xs text-red-500 mt-1">Out of stock</p>}
                    </div>
                  );
                })}
              </div>

              {filteredProducts.length > INITIAL_DISPLAY_COUNT && !showAllProducts && (
                <div className="mt-8 flex justify-center">
                  <button
                    onClick={() => setShowAllProducts(true)}
                    className="flex items-center gap-2 rounded-xl border border-purple-200 bg-white px-6 py-3 text-sm font-semibold text-purple-600 transition hover:bg-purple-50 hover:border-purple-300"
                  >
                    View All {filteredProducts.length} Products
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Product Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={closeModal}>
          <div className="relative max-w-3xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <button onClick={closeModal} className="absolute right-4 top-4 z-10 rounded-full bg-white p-2 shadow-lg hover:bg-slate-100 transition">
              <X size={18} />
            </button>
            <div className="grid md:grid-cols-2">
              <div className="bg-slate-100 p-6 flex items-center justify-center">
                <img src={selectedProduct.image} alt={selectedProduct.name} className="h-64 w-full object-contain" />
              </div>
              <div className="p-6">
                <h2 className="text-xl font-black text-slate-950">{selectedProduct.name}</h2>
                <p className="text-sm text-purple-600 mt-1">{selectedProduct.category}</p>
                <p className="mt-3 text-slate-600 text-sm leading-relaxed">
                  {selectedProduct.description || "No description available."}
                </p>
                <div className="mt-4">
                  <p className="text-2xl font-black text-purple-600">KSh {selectedProduct.price?.toLocaleString()}</p>
                  {selectedProduct.oldPrice && (
                    <p className="text-sm text-slate-400 line-through">KSh {selectedProduct.oldPrice?.toLocaleString()}</p>
                  )}
                </div>
                {productReviews.length > 0 && (
                  <div className="mt-3 flex items-center gap-2">
                    {getRatingStars(parseFloat(getAverageRating(selectedProduct.id) || "0"), 14)}
                    <span className="text-sm text-slate-600">
                      ({productReviews.length} {productReviews.length === 1 ? "review" : "reviews"})
                    </span>
                  </div>
                )}
                <div className="mt-4">
                  <p className="text-sm text-slate-500">Stock: {selectedProduct.stock || 0} units</p>
                  {selectedProduct.stock === 0 && <p className="text-sm text-red-500 mt-1">Out of stock</p>}
                </div>
                {selectedProduct.stock > 0 ? (
                  <div className="mt-5 flex items-center gap-3">
                    <div className="flex items-center rounded-lg border border-slate-200">
                      <button onClick={() => handleQuantityChange(quantity - 1)} disabled={quantity <= 1} className="p-2 hover:bg-slate-100 disabled:opacity-40">
                        <Minus size={16} />
                      </button>
                      <span className="w-10 text-center font-bold text-sm">{quantity}</span>
                      <button onClick={() => handleQuantityChange(quantity + 1)} disabled={quantity >= (selectedProduct.stock || 0)} className="p-2 hover:bg-slate-100 disabled:opacity-40">
                        <Plus size={16} />
                      </button>
                    </div>
                    <button onClick={addToCart} className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-purple-600 py-2.5 text-sm font-bold text-white hover:bg-purple-700 transition">
                      <ShoppingCart size={16} /> Add to Cart
                    </button>
                  </div>
                ) : (
                  <div className="mt-5">
                    <button disabled className="w-full flex items-center justify-center gap-2 rounded-lg bg-gray-300 py-2.5 text-sm font-bold text-gray-500 cursor-not-allowed">
                      Out of Stock
                    </button>
                  </div>
                )}
                {canReview && (
                  <button onClick={() => setShowReviewModal(true)} className="mt-4 w-full flex items-center justify-center gap-2 rounded-lg border border-purple-200 bg-purple-50 py-2 text-sm font-semibold text-purple-600 hover:bg-purple-100 transition">
                    <MessageSquare size={14} /> Write a Review
                  </button>
                )}
              </div>
            </div>
            {productReviews.length > 0 && (
              <div className="border-t border-slate-200 p-5">
                <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <MessageSquare size={16} className="text-purple-600" /> Customer Reviews
                </h3>
                <div className="space-y-3 max-h-48 overflow-y-auto">
                  {productReviews.map((review) => (
                    <div key={review.id} className="border-b border-slate-100 pb-3 last:border-0">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {getRatingStars(review.rating, 12)}
                          <span className="text-sm font-medium text-slate-900">{review.userName || "Customer"}</span>
                        </div>
                        <span className="text-xs text-slate-400">{new Date(review.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="mt-1 text-sm text-slate-600">{review.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setShowReviewModal(false)}>
          <div className="relative max-w-md w-full bg-white rounded-2xl shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setShowReviewModal(false)} className="absolute right-4 top-4 z-10 rounded-full bg-white p-2 shadow-lg hover:bg-slate-100 transition">
              <X size={18} />
            </button>
            <div className="p-5">
              <div className="text-center mb-3">
                <img src={selectedProduct?.image} alt={selectedProduct?.name} className="w-14 h-14 rounded-xl object-cover mx-auto mb-2" />
                <h3 className="text-lg font-bold text-slate-900">Write a Review</h3>
                <p className="text-xs text-slate-500 mt-1">{selectedProduct?.name}</p>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Your Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button key={star} onClick={() => setReviewRating(star)} className="focus:outline-none">
                        <Star size={28} className={star <= reviewRating ? "fill-yellow-400 text-yellow-400" : "text-slate-300"} />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Your Review</label>
                  <textarea
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share your experience with this product..."
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-400 resize-none"
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button onClick={() => setShowReviewModal(false)} className="flex-1 rounded-lg border border-slate-200 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                    Cancel
                  </button>
                  <button onClick={submitReview} className="flex-1 rounded-lg bg-purple-600 py-2 text-sm font-semibold text-white hover:bg-purple-700">
                    Submit Review
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}