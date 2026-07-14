import React, { useState, useEffect } from "react";
import { 
  ShoppingBag, Search, X, ShoppingCart, User, Phone, Mail, MapPin, 
  ChevronRight, Star, Minus, Plus, Heart, CreditCard, ArrowLeft, 
  CheckCircle2, Clock, ShieldCheck, Moon, Sun, PhoneCall, Gift, Check,
  Sparkles, Eye, Trash2, ArrowUpDown
} from "lucide-react";
import ChocoBackground from "./components/ChocoBackground";
import InvoiceView from "./components/InvoiceView";
import AIChatDrawer from "./components/AIChatDrawer";
import AdminDashboard from "./components/AdminDashboard";
import { Product, CartItem, CartItemDetails, Order, CustomerDetails, Review } from "./types";
import { BRAND_INFO, COUPONS, HERO_BANNER_PATH } from "./data";

export default function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [activeTab, setActiveTab] = useState<"home" | "shop" | "track" | "about" | "contact" | "admin" | "checkout">("home");
  
  // Products and Catalog State
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [categories, setCategories] = useState<string[]>(["All"]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedProductImageIdx, setSelectedProductImageIdx] = useState(0);
  const [selectedProductWeight, setSelectedProductWeight] = useState("");
  const [detailQuantity, setDetailQuantity] = useState(1);
  const [reviews, setReviews] = useState<Review[]>([]);

  // User Review Addition Form inside product detail modal
  const [reviewName, setReviewName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  // Shopping Cart state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);
  
  // Coupon state
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any | null>(null);
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");

  // Checkout form state
  const [checkoutName, setCheckoutName] = useState("");
  const [checkoutMobile, setCheckoutMobile] = useState("");
  const [checkoutEmail, setCheckoutEmail] = useState("");
  const [checkoutAddress, setCheckoutAddress] = useState("");
  const [checkoutCity, setCheckoutCity] = useState("");
  const [checkoutState, setCheckoutState] = useState("");
  const [checkoutPin, setCheckoutPin] = useState("");
  const [checkoutPaymentMethod, setCheckoutPaymentMethod] = useState<"COD" | "UPI">("COD");

  // Success screen state
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  // Tracking state
  const [trackOrderIdInput, setTrackOrderIdInput] = useState("");
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [trackError, setTrackError] = useState("");

  // Static Policy Modals
  const [policyType, setPolicyType] = useState<"privacy" | "terms" | "refund" | null>(null);

  // Fetch Products initial
  const fetchProductsList = async () => {
    try {
      const res = await fetch("/api/products");
      const data = await res.json();
      setProducts(data);
      
      // Compute unique categories
      const uniqueCats = ["All", ...Array.from(new Set(data.map((p: Product) => p.category))) as string[]];
      setCategories(uniqueCats);
    } catch (err) {
      console.error("Failed to load products list:", err);
    }
  };

  useEffect(() => {
    fetchProductsList();
  }, []);

  // Initialize selected product weight default when modal opens
  useEffect(() => {
    if (selectedProduct) {
      setSelectedProductWeight(selectedProduct.weights[0].weight);
      setSelectedProductImageIdx(0);
      setDetailQuantity(1);
    }
  }, [selectedProduct]);

  // Sync cart item details
  const getCartDetails = (): CartItemDetails[] => {
    return cart.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      const weightOpt = product?.weights.find((w) => w.weight === item.selectedWeight);
      const unitPrice = weightOpt ? weightOpt.price : product?.price || 0;
      return {
        productId: item.productId,
        productName: product?.name || "Unknown Chocolate Powder",
        productImage: product?.images[0] || "https://images.unsplash.com/photo-1544787219-7f47ccb76574",
        selectedWeight: item.selectedWeight,
        quantity: item.quantity,
        price: unitPrice,
        totalPrice: unitPrice * item.quantity,
      };
    });
  };

  const cartDetails = getCartDetails();

  // Pricing calculations
  const calculatePricing = () => {
    const subtotal = cartDetails.reduce((sum, item) => sum + item.totalPrice, 0);
    
    // Apply Coupon discount
    let discount = 0;
    if (appliedCoupon) {
      if (appliedCoupon.code === "FREESHIP") {
        discount = 0; // Handled specially in shipping fee
      } else if (appliedCoupon.discountType === "percentage") {
        discount = Math.round(subtotal * (appliedCoupon.value / 100));
      } else {
        discount = Math.min(subtotal, appliedCoupon.value);
      }
    }

    // Standard Shipping is ₹50. Free if subtotal - discount >= 499 OR if FREESHIP applied
    const eligibleForFreeShip = (subtotal - discount) >= 499 || (appliedCoupon && appliedCoupon.code === "FREESHIP");
    const shipping = subtotal > 0 && !eligibleForFreeShip ? 50 : 0;

    // GST is 18% inclusive in subtotal. Let's show the breakdown:
    const gst = Math.round((subtotal - discount) * 0.18);

    const total = Math.max(0, subtotal - discount + shipping);

    return { subtotal, discount, gst, shipping, total };
  };

  const pricingSummary = calculatePricing();

  // Add/Remove Cart actions
  const addToCart = (productId: string, weight: string, qty: number) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    const existingIdx = cart.findIndex(
      (item) => item.productId === productId && item.selectedWeight === weight
    );

    const weightOpt = product.weights.find((w) => w.weight === weight);
    const availableStock = weightOpt ? weightOpt.stock : 99;

    if (existingIdx > -1) {
      const updated = [...cart];
      const newQty = updated[existingIdx].quantity + qty;
      if (newQty > availableStock) {
        alert(`Sorry, Aashish is curing a new batch. Only ${availableStock} packs of ${weight} available currently!`);
        updated[existingIdx].quantity = availableStock;
      } else {
        updated[existingIdx].quantity = newQty;
      }
      setCart(updated);
    } else {
      if (qty > availableStock) {
        alert(`Only ${availableStock} packs of ${weight} available currently. Adding ${availableStock} to cart.`);
        qty = availableStock;
      }
      if (qty > 0) {
        const weightOpt = product.weights.find((w) => w.weight === weight);
        const price = weightOpt ? weightOpt.price : product.price;
        setCart([...cart, { productId, selectedWeight: weight, quantity: qty, price }]);
      }
    }
    
    // Smooth notification flyout
    setIsCartOpen(true);
  };

  const updateCartQty = (productId: string, weight: string, newQty: number) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    const weightOpt = product.weights.find((w) => w.weight === weight);
    const availableStock = weightOpt ? weightOpt.stock : 99;

    if (newQty <= 0) {
      setCart(cart.filter((item) => !(item.productId === productId && item.selectedWeight === weight)));
      return;
    }

    if (newQty > availableStock) {
      alert(`Only ${availableStock} units of ${weight} in warehouse stock.`);
      newQty = availableStock;
    }

    const updated = cart.map((item) => {
      if (item.productId === productId && item.selectedWeight === weight) {
        return { ...item, quantity: newQty };
      }
      return item;
    });
    setCart(updated);
  };

  const toggleWishlist = (id: string) => {
    if (wishlist.includes(id)) {
      setWishlist(wishlist.filter((wid) => wid !== id));
    } else {
      setWishlist([...wishlist, id]);
    }
  };

  // Coupons code apply
  const handleApplyCoupon = () => {
    setCouponError("");
    setCouponSuccess("");

    const code = couponInput.toUpperCase().trim();
    const subtotal = cartDetails.reduce((sum, item) => sum + item.totalPrice, 0);

    if (subtotal === 0) {
      setCouponError("Add rich chocolates to cart first!");
      return;
    }

    const found = COUPONS.find((c) => c.code === code);
    if (!found) {
      setCouponError("Invalid promo code. Try ASGOLD10 or CHOCO20!");
      return;
    }

    if (found.minOrderValue && subtotal < found.minOrderValue) {
      setCouponError(`Minimum purchase of ₹${found.minOrderValue} required for this coupon!`);
      return;
    }

    setAppliedCoupon(found);
    setCouponSuccess(`Coupon ${found.code} applied successfully! Enjoy the discounts.`);
  };

  // Checkout submit order
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!cart.length) {
      alert("Your cart is currently empty!");
      return;
    }

    const customer: CustomerDetails = {
      name: checkoutName,
      mobile: checkoutMobile,
      email: checkoutEmail || "no-email@asrcb.com",
      address: checkoutAddress,
      city: checkoutCity,
      state: checkoutState,
      pinCode: checkoutPin
    };

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer,
          items: cartDetails,
          paymentMethod: checkoutPaymentMethod,
          couponCode: appliedCoupon?.code || null,
          pricingSummary
        })
      });

      if (!res.ok) {
        throw new Error("Failed to process order. Please retry.");
      }

      const data = await res.json();
      setCreatedOrder(data.order);
      
      // Clear cart
      setCart([]);
      setAppliedCoupon(null);
      setCouponInput("");
      
      // Refresh local catalog stock levels
      fetchProductsList();

      // Clear form
      setCheckoutName("");
      setCheckoutMobile("");
      setCheckoutEmail("");
      setCheckoutAddress("");
      setCheckoutCity("");
      setCheckoutState("");
      setCheckoutPin("");

      setActiveTab("success");
    } catch (err) {
      console.error(err);
      alert("Order placement failed. Check connection or parameters.");
    }
  };

  // Cancel order (customer-facing)
  const handleCancelOrder = async (orderId: string) => {
    if (!window.confirm("Do you really want to cancel this delicious chocolate order?")) return;

    try {
      const res = await fetch(`/api/orders/${orderId}/cancel`, {
        method: "POST"
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Failed to cancel order.");
        return;
      }

      setTrackedOrder(data.order);
      alert(`Order ${orderId} has been cancelled successfully. Refund processing started if paid.`);
      fetchProductsList();
    } catch (err) {
      console.error(err);
      alert("Connection failed while cancelling.");
    }
  };

  // Track order input lookup
  const handleTrackOrderLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackError("");
    setTrackedOrder(null);

    const oid = trackOrderIdInput.toUpperCase().trim();
    if (!oid) return;

    try {
      const res = await fetch(`/api/orders/${oid}`);
      if (!res.ok) {
        setTrackError("We couldn't find an order with that ID. Ensure spelling matches 'AS-RCB-XXXXXX'.");
        return;
      }
      const data = await res.json();
      setTrackedOrder(data);
    } catch (err) {
      setTrackError("Server error looking up order. Try again later.");
    }
  };

  // Add custom review inside modal
  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    if (!reviewName.trim() || !reviewComment.trim()) {
      alert("Provide a name and a comment.");
      return;
    }

    const newRev: Review = {
      id: "rev-" + Date.now(),
      userName: reviewName,
      rating: Number(reviewRating),
      comment: reviewComment,
      date: new Date().toISOString().split("T")[0]
    };

    const updatedProducts = products.map((p) => {
      if (p.id === selectedProduct.id) {
        const updatedReviews = [newRev, ...p.reviews];
        const newRating = Number((updatedReviews.reduce((sum, r) => sum + r.rating, 0) / updatedReviews.length).toFixed(1));
        return {
          ...p,
          reviews: updatedReviews,
          rating: newRating
        };
      }
      return p;
    });

    setProducts(updatedProducts);
    const foundUpdated = updatedProducts.find((p) => p.id === selectedProduct.id);
    if (foundUpdated) {
      setSelectedProduct(foundUpdated);
    }

    setReviewName("");
    setReviewComment("");
    setReviewRating(5);
    alert("Thank you! Your feedback has been logged.");
  };

  // Filter & Search products logic
  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === "All" || p.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className={`min-h-screen font-sans ${darkMode ? "dark text-stone-100 bg-stone-950" : "text-stone-900 bg-stone-50"}`}>
      
      {/* Interactive Floating Canvas Background */}
      <ChocoBackground darkMode={darkMode} />

      {/* Header bar / Brand Navigation banner */}
      <header className="sticky top-0 z-30 bg-stone-900/80 backdrop-blur-md border-b border-amber-800/20 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-16">
          
          {/* Logo */}
          <div 
            onClick={() => { setActiveTab("home"); setSelectedProduct(null); }}
            className="flex items-center gap-2 cursor-pointer group"
          >
            <div className="bg-amber-800 p-2 rounded-xl border border-amber-400/20 group-hover:bg-amber-900 transition-colors">
              <ShoppingBag className="w-5 h-5 text-amber-100 group-hover:scale-105 transition-transform" />
            </div>
            <div>
              <h1 className="text-sm font-black font-serif uppercase tracking-widest text-amber-300">
                A.S Chocolate
              </h1>
              <p className="text-[9px] text-red-400 font-bold uppercase tracking-widest">RCB Powder</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex gap-6 text-xs font-black uppercase tracking-wider">
            <button 
              onClick={() => { setActiveTab("home"); setSelectedProduct(null); }}
              className={`hover:text-amber-300 transition-colors cursor-pointer ${activeTab === "home" ? "text-amber-400 font-extrabold" : "text-stone-300"}`}
            >
              Home
            </button>
            <button 
              onClick={() => { setActiveTab("shop"); setSelectedProduct(null); }}
              className={`hover:text-amber-300 transition-colors cursor-pointer ${activeTab === "shop" ? "text-amber-400 font-extrabold" : "text-stone-300"}`}
            >
              Collection
            </button>
            <button 
              onClick={() => { setActiveTab("track"); setSelectedProduct(null); }}
              className={`hover:text-amber-300 transition-colors cursor-pointer ${activeTab === "track" ? "text-amber-400 font-extrabold" : "text-stone-300"}`}
            >
              Track Order
            </button>
            <button 
              onClick={() => { setActiveTab("about"); setSelectedProduct(null); }}
              className={`hover:text-amber-300 transition-colors cursor-pointer ${activeTab === "about" ? "text-amber-400 font-extrabold" : "text-stone-300"}`}
            >
              Our Story
            </button>
            <button 
              onClick={() => { setActiveTab("contact"); setSelectedProduct(null); }}
              className={`hover:text-amber-300 transition-colors cursor-pointer ${activeTab === "contact" ? "text-amber-400 font-extrabold" : "text-stone-300"}`}
            >
              Contact
            </button>
            <button 
              onClick={() => { setActiveTab("admin"); setSelectedProduct(null); }}
              className={`hover:text-amber-300 transition-colors cursor-pointer ${activeTab === "admin" ? "text-amber-400 font-extrabold" : "text-stone-300"}`}
            >
              Admin
            </button>
          </nav>

          {/* Icons & Controls */}
          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl text-stone-300 hover:text-amber-400 hover:bg-stone-800 transition-all cursor-pointer"
              title={darkMode ? "Switch to Golden Light Mode" : "Switch to Chocolate Dark Mode"}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Wishlist Indicators */}
            <div className="relative text-stone-300 hover:text-amber-400 transition-colors cursor-pointer hidden sm:block">
              <Heart className="w-4.5 h-4.5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[9px] px-1 rounded-full font-bold">
                  {wishlist.length}
                </span>
              )}
            </div>

            {/* Shopping Cart Trigger */}
            <button
              onClick={() => setIsCartOpen(true)}
              id="btn-open-cart"
              className="bg-amber-800 hover:bg-amber-900 border border-amber-500/20 px-3 py-1.5 rounded-xl flex items-center gap-2 transition-all cursor-pointer text-xs font-bold"
            >
              <ShoppingCart className="w-4 h-4 text-amber-200" />
              <span className="hidden sm:inline">Bag</span>
              <span className="bg-amber-200 text-amber-950 text-[10px] px-1.5 py-0.5 rounded-full font-black font-mono">
                {cart.reduce((sum, i) => sum + i.quantity, 0)}
              </span>
            </button>
          </div>

        </div>
      </header>

      {/* Sub Header Notice ticker */}
      <div className="bg-gradient-to-r from-amber-900 via-red-950 to-amber-900 text-amber-100 text-[10px] font-bold text-center py-2 uppercase tracking-widest border-b border-amber-800/10">
        📢 FREE SHIPPING ON ALL ORDERS OF ₹499 OR MORE! USE COUPON: <span className="bg-amber-800 px-1.5 py-0.5 rounded text-white font-mono">ASGOLD10</span> FOR 10% OFF NOW!
      </div>

      {/* Main Core Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-[75vh]">
        
        {/* HOMEPAGE VIEW */}
        {activeTab === "home" && (
          <div className="space-y-16 animate-in fade-in duration-300">
            
            {/* Premium Hero Banner Section */}
            <div className="relative rounded-3xl overflow-hidden shadow-2xl bg-stone-900 border border-amber-800/10">
              <img
                src={HERO_BANNER_PATH}
                alt="A.S Chocolate Powder Premium Banner"
                referrerPolicy="no-referrer"
                className="w-full h-[350px] md:h-[500px] object-cover opacity-85"
              />
              {/* Gold gradient masking */}
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-stone-950 via-stone-950/20 to-transparent" />

              {/* Text content */}
              <div className="absolute bottom-0 left-0 p-6 md:p-12 w-full max-w-2xl space-y-4">
                <span className="bg-red-600/80 text-white text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border border-red-500/20 inline-block">
                  Signature Cocoa House
                </span>
                <h1 className="text-3xl md:text-5xl font-black font-serif text-white uppercase tracking-tight leading-none text-shadow">
                  Pure Velvet <span className="text-amber-400">Chocolate</span> Powder RCB
                </h1>
                <p className="text-stone-300 text-xs md:text-sm max-w-lg leading-relaxed">
                  Crafted by <span className="text-amber-300 font-bold">{BRAND_INFO.owner}</span>, we bring you slow-roasted, ultra-fine, premium soluble cocoa powder blends designed to enrich your lifestyle.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    onClick={() => setActiveTab("shop")}
                    id="btn-hero-explore"
                    className="bg-amber-800 hover:bg-amber-900 text-white font-bold text-xs px-6 py-3 rounded-xl uppercase tracking-wider transition-all cursor-pointer shadow-md"
                  >
                    Explore Collection
                  </button>
                  <button
                    onClick={() => setActiveTab("about")}
                    className="bg-stone-900/60 hover:bg-stone-900/90 text-amber-200 font-bold text-xs px-6 py-3 rounded-xl uppercase tracking-wider transition-all cursor-pointer border border-amber-500/20"
                  >
                    Aashish's Story
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Benefits Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              {[
                { label: "Pure Velvet Bean", val: "100% Single Origin Cocoa" },
                { label: "Soluble Luxury", val: "No Lump Hot/Cold Blend" },
                { label: "Antioxidant Rich", val: "Essential Vitamins & Minerals" },
                { label: "Premium Craft", val: "Made with Love by Aashish" }
              ].map((benefit, idx) => (
                <div key={idx} className="bg-stone-900/40 border border-stone-800 rounded-2xl p-5 shadow-sm">
                  <p className="text-[10px] uppercase font-bold text-amber-500">{benefit.label}</p>
                  <p className="text-xs text-stone-300 mt-1 font-semibold">{benefit.val}</p>
                </div>
              ))}
            </div>

            {/* Featured Best Sellers Section */}
            <div className="space-y-6">
              <div className="flex justify-between items-end border-b border-stone-900 pb-4">
                <div>
                  <h2 className="text-xs uppercase font-black text-amber-400 tracking-wider">Top Picks</h2>
                  <h3 className="text-2xl font-black font-serif uppercase tracking-tight text-stone-100">Best Sellers</h3>
                </div>
                <button 
                  onClick={() => setActiveTab("shop")} 
                  className="text-xs text-amber-400 hover:text-amber-300 font-bold hover:underline flex items-center cursor-pointer"
                >
                  View All Collection <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.filter(p => p.isBestSeller).map((product) => (
                  <div 
                    key={product.id}
                    onClick={() => setSelectedProduct(product)}
                    className="bg-stone-900/40 hover:bg-stone-900/90 border border-stone-800 hover:border-amber-900/40 rounded-2xl p-4 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 group shadow-lg cursor-pointer"
                  >
                    <div className="space-y-3 relative">
                      <div className="relative rounded-xl overflow-hidden bg-stone-950 aspect-square">
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <span className="absolute top-2 left-2 bg-amber-800 text-amber-100 text-[9px] font-black uppercase px-2 py-0.5 rounded-full">
                          BEST SELLER
                        </span>
                      </div>
                      
                      <div className="space-y-1.5">
                        <p className="text-[10px] text-amber-500 uppercase tracking-wider font-mono font-bold">{product.category}</p>
                        <h4 className="font-bold text-sm text-stone-200 font-serif leading-tight group-hover:text-amber-400 transition-colors">
                          {product.name}
                        </h4>
                        <div className="flex items-center gap-1">
                          <div className="flex text-amber-400">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star key={i} className={`w-3.5 h-3.5 ${i < Math.floor(product.rating) ? "fill-amber-400" : ""}`} />
                            ))}
                          </div>
                          <span className="text-[10px] text-stone-400 font-bold font-mono">({product.rating})</span>
                        </div>
                        <p className="text-stone-400 text-xs leading-relaxed line-clamp-2">{product.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-stone-850 pt-3 mt-4">
                      <div className="font-mono text-stone-200">
                        <span className="text-[10px] text-stone-500">From </span>
                        <span className="text-base font-bold text-amber-400">₹{product.price}</span>
                      </div>
                      <span className="bg-stone-800 group-hover:bg-amber-800 text-[10px] uppercase font-bold text-stone-300 group-hover:text-white px-3.5 py-1.5 rounded-xl transition-colors">
                        Quick view
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* About A.S Chocolate Powder RCB Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center bg-stone-900 border border-stone-800 rounded-3xl p-6 md:p-10 shadow-2xl">
              <div className="space-y-4">
                <span className="text-red-500 text-xs font-bold uppercase tracking-wider">Aashish Sharma's Craftsmanship</span>
                <h2 className="text-2xl md:text-3xl font-serif font-black uppercase text-amber-400 tracking-tight">
                  About A.S Chocolate Powder RCB
                </h2>
                <p className="text-stone-300 text-xs md:text-sm leading-relaxed">
                  {BRAND_INFO.description}
                </p>
                <p className="text-stone-300 text-xs md:text-sm leading-relaxed">
                  Every tin canister holds the finest selected cocoa beans roasted to perfection, ensuring rich body, beautiful dissolve rate, and delicious chocolate profile. Perfect for professional bakers, cafe hot cocoa drinks, daily morning milk shakes, and fitness regimes.
                </p>
                <div className="pt-2 flex items-center gap-4">
                  <div>
                    <h5 className="font-bold text-stone-200 text-xs font-mono uppercase tracking-wider">Customer Hotline</h5>
                    <p className="text-amber-400 font-extrabold text-sm font-mono mt-0.5">{BRAND_INFO.phone}</p>
                  </div>
                  <div className="border-l border-stone-800 pl-4">
                    <h5 className="font-bold text-stone-200 text-xs font-mono uppercase tracking-wider">Founding Director</h5>
                    <p className="text-stone-300 text-sm mt-0.5 font-bold italic">{BRAND_INFO.owner}</p>
                  </div>
                </div>
              </div>
              <div className="relative rounded-2xl overflow-hidden aspect-video shadow-lg">
                <img
                  src="https://images.unsplash.com/photo-1511381939415-e44015466834?auto=format&fit=crop&w=600&q=80"
                  alt="Roasting Cocoa Beans"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Interactive Reviews Ticker */}
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-[10px] uppercase font-black tracking-widest text-amber-500">Loyal Chocolate Club</h2>
                <h3 className="text-2xl font-serif font-black uppercase tracking-tight mt-1 text-stone-100">Customer Testimonials</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { user: "Amit Sharma", rating: 5, comment: "I've tried almost every cocoa brand in India, but A.S Chocolate RCB is something else. The fragrance is pure heaven. Truly premium product." },
                  { user: "Sneha Patel", rating: 5, comment: "Golden Hazelnut blend in warm almond milk has become my nightly sleep ritual! Highly recommend, great packing too." },
                  { user: "Rohit Malhotra", rating: 5, comment: "Super convenient cash on delivery option, fast delivery, and the powder resolves easily without any gritty residue." }
                ].map((testi, idx) => (
                  <div key={idx} className="bg-stone-900/30 border border-stone-850 p-5 rounded-2xl space-y-3">
                    <div className="flex text-amber-400 gap-0.5">
                      {Array.from({ length: testi.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400" />
                      ))}
                    </div>
                    <p className="text-stone-300 text-xs italic leading-relaxed">"{testi.comment}"</p>
                    <p className="text-stone-400 font-bold text-[11px] uppercase tracking-wider text-right font-mono">— {testi.user}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* SHOP / GALLERY SECTION */}
        {activeTab === "shop" && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-900 pb-6">
              <div>
                <h2 className="text-xs uppercase font-black text-amber-400 tracking-wider">Premium Catalog</h2>
                <h3 className="text-2xl font-black font-serif uppercase text-stone-100">Explore Collection</h3>
              </div>

              {/* Search Bar */}
              <div className="relative w-full md:max-w-xs">
                <input
                  type="text"
                  placeholder="Search cocoa blends..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-stone-900 border border-stone-800 focus:border-amber-700 rounded-xl px-4 py-2.5 pl-10 text-xs text-stone-100 focus:outline-none"
                />
                <Search className="w-4 h-4 text-stone-500 absolute left-3.5 top-3.5" />
              </div>
            </div>

            {/* Category Filters */}
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar scroll-smooth">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap border ${
                    selectedCategory === cat
                      ? "bg-amber-800 text-white border-amber-500 shadow"
                      : "bg-stone-900/40 hover:bg-stone-900/90 text-stone-400 hover:text-white border-stone-850"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Catalog Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  onClick={() => setSelectedProduct(product)}
                  className="bg-stone-900/40 hover:bg-stone-900/90 border border-stone-800 hover:border-amber-900/40 rounded-2xl p-4 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 group shadow-lg cursor-pointer"
                >
                  <div className="space-y-3 relative">
                    <div className="relative rounded-xl overflow-hidden bg-stone-950 aspect-square">
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {product.isNewArrival && (
                        <span className="absolute top-2 left-2 bg-blue-600 text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-full">
                          NEW ARRIVAL
                        </span>
                      )}
                      {product.isBestSeller && (
                        <span className="absolute top-2 right-2 bg-amber-800 text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-full">
                          BEST SELLER
                        </span>
                      )}
                    </div>
                    
                    <div className="space-y-1.5">
                      <p className="text-[10px] text-amber-500 uppercase tracking-wider font-mono font-bold">{product.category}</p>
                      <h4 className="font-bold text-sm text-stone-200 font-serif leading-tight group-hover:text-amber-400 transition-colors">
                        {product.name}
                      </h4>
                      <div className="flex items-center gap-1">
                        <div className="flex text-amber-400">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className={`w-3.5 h-3.5 ${i < Math.floor(product.rating) ? "fill-amber-400" : ""}`} />
                          ))}
                        </div>
                        <span className="text-[10px] text-stone-400 font-bold font-mono">({product.rating})</span>
                      </div>
                      <p className="text-stone-400 text-xs leading-relaxed line-clamp-2">{product.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-stone-850 pt-3 mt-4">
                    <div className="font-mono text-stone-200">
                      <span className="text-[10px] text-stone-500">From </span>
                      <span className="text-base font-bold text-amber-400">₹{product.price}</span>
                    </div>
                    <span className="bg-stone-800 group-hover:bg-amber-800 text-[10px] uppercase font-bold text-stone-300 group-hover:text-white px-3.5 py-1.5 rounded-xl transition-colors">
                      Quick view
                    </span>
                  </div>
                </div>
              ))}
              
              {filteredProducts.length === 0 && (
                <div className="col-span-full py-16 text-center space-y-2">
                  <p className="text-stone-400 text-sm italic">No chocolate powders match your search keywords or categories.</p>
                  <button 
                    onClick={() => { setSelectedCategory("All"); setSearchQuery(""); }}
                    className="text-xs text-amber-400 font-bold hover:underline cursor-pointer"
                  >
                    Clear all filters
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ORDER TRACKING & CANCELLATION */}
        {activeTab === "track" && (
          <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in duration-300">
            <div className="text-center">
              <h2 className="text-xs uppercase font-black text-amber-400 tracking-wider">Customer Portal</h2>
              <h3 className="text-2xl font-black font-serif uppercase text-stone-100 mt-1">Track & Manage Order</h3>
              <p className="text-xs text-stone-400 mt-1">Check dispatch status or trigger instant order cancellations</p>
            </div>

            <form onSubmit={handleTrackOrderLookup} className="bg-stone-900 border border-stone-800 p-6 rounded-2xl space-y-4 shadow-xl">
              <div>
                <label className="block text-xs font-bold text-stone-300 uppercase mb-2">Order ID Reference</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="e.g. AS-RCB-XXXXXX"
                    value={trackOrderIdInput}
                    onChange={(e) => setTrackOrderIdInput(e.target.value)}
                    className="flex-1 bg-stone-950 border border-stone-800 focus:border-amber-700 rounded-xl px-4 py-2.5 text-xs text-stone-100 font-mono focus:outline-none placeholder-stone-600"
                  />
                  <button
                    type="submit"
                    className="bg-amber-800 hover:bg-amber-900 text-white text-xs font-bold px-6 py-2.5 rounded-xl uppercase tracking-wider transition-all cursor-pointer"
                  >
                    Locate Order
                  </button>
                </div>
              </div>

              {trackError && (
                <p className="text-xs text-red-400 font-semibold text-center mt-2">{trackError}</p>
              )}
            </form>

            {/* Order Display details */}
            {trackedOrder && (
              <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 space-y-6 shadow-xl animate-in fade-in duration-300">
                <div className="flex justify-between items-start border-b border-stone-800 pb-4">
                  <div>
                    <span className="bg-amber-900/30 text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded font-mono border border-amber-800/30">
                      ID: {trackedOrder.id}
                    </span>
                    <p className="text-[10px] text-stone-500 mt-1">Ordered on: {new Date(trackedOrder.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-stone-300">Total Bill</p>
                    <p className="text-base font-bold text-amber-400 font-mono">₹{trackedOrder.total}</p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-3">
                  <p className="text-xs font-bold text-stone-300">Delivery Status Checklist</p>
                  <div className="relative">
                    <div className="h-1.5 w-full bg-stone-800 rounded-full" />
                    
                    {/* Status progress bar fills */}
                    <div className={`h-1.5 rounded-full bg-amber-600 absolute top-0 transition-all duration-1000 ${
                      trackedOrder.orderStatus === "Cancelled" ? "bg-red-600 w-full" :
                      trackedOrder.orderStatus === "Delivered" ? "w-full" :
                      trackedOrder.orderStatus === "Shipped" ? "w-2/3" :
                      trackedOrder.orderStatus === "Confirmed" ? "w-1/3" : "w-12"
                    }`} />

                    {/* Nodes */}
                    <div className="flex justify-between mt-3 text-[10px] font-bold text-stone-400 uppercase tracking-wider font-mono">
                      <span>Received</span>
                      <span>Confirmed</span>
                      <span>Shipped</span>
                      <span>Delivered</span>
                    </div>
                  </div>

                  {trackedOrder.orderStatus === "Cancelled" ? (
                    <div className="bg-red-950/40 border border-red-900/40 text-red-400 rounded-xl p-3.5 text-xs text-center font-bold">
                      🔴 This order has been CANCELLED and restocking was completed. Refund status: {trackedOrder.paymentStatus}.
                    </div>
                  ) : (
                    <div className="bg-stone-950/40 border border-stone-800 text-stone-300 rounded-xl p-3.5 text-xs space-y-1.5">
                      <p className="font-semibold text-amber-300">Estimated Delivery: {new Date(trackedOrder.estimatedDelivery).toLocaleDateString()}</p>
                      <p>Current Handshake: <span className="font-extrabold text-stone-100 uppercase">{trackedOrder.orderStatus}</span></p>
                      <p className="text-[11px] text-stone-500">Carrier will reach customer soon. Ensure phone {trackedOrder.customer.mobile} is reachable.</p>
                    </div>
                  )}
                </div>

                {/* Ordered Items summary list */}
                <div className="space-y-2">
                  <p className="text-xs font-bold text-stone-300">Ordered Products</p>
                  <div className="divide-y divide-stone-800/40">
                    {trackedOrder.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center py-2 text-xs">
                        <div>
                          <p className="font-semibold text-stone-200">{item.productName}</p>
                          <p className="text-[10px] text-stone-500">Pack Weight: {item.selectedWeight}</p>
                        </div>
                        <p className="font-mono text-stone-300 font-bold">₹{item.price} x{item.quantity}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Invoice Button */}
                <div className="flex gap-2">
                  <button
                    onClick={() => { setShowInvoiceModal(true); setCreatedOrder(trackedOrder); }}
                    className="flex-1 bg-stone-800 hover:bg-stone-700 text-stone-200 py-3 rounded-xl text-xs font-bold uppercase transition-colors text-center cursor-pointer"
                  >
                    Download / View Invoice
                  </button>

                  {/* Cancel Button before Shipped */}
                  {trackedOrder.orderStatus !== "Shipped" && trackedOrder.orderStatus !== "Delivered" && trackedOrder.orderStatus !== "Cancelled" && (
                    <button
                      onClick={() => handleCancelOrder(trackedOrder.id)}
                      className="bg-red-950 hover:bg-red-900 text-red-400 hover:text-white border border-red-900/50 hover:border-red-600 px-5 rounded-xl text-xs font-bold uppercase transition-colors cursor-pointer"
                    >
                      Cancel Order
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ABOUT / STORY SECTION */}
        {activeTab === "about" && (
          <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-300">
            <div className="text-center">
              <h2 className="text-xs uppercase font-black text-amber-400 tracking-wider">Our Heritage</h2>
              <h3 className="text-3xl font-black font-serif uppercase text-stone-100 mt-1">Aashish Sharma's Story</h3>
              <p className="text-xs text-stone-400 mt-1">Sipping the pure royalty of chocolate powder</p>
            </div>

            <div className="prose prose-stone max-w-none text-xs md:text-sm text-stone-300 leading-relaxed space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div className="space-y-4">
                  <p className="font-bold text-amber-300">The Dream of Premium Soluble Cocoa</p>
                  <p>
                    A.S Chocolate Powder RCB began in 2024, founded by a passionate food entrepreneur, Aashish Sharma. Frustrated by commercial chocolate powders packed with artificial fillers, chalky preservatives, and excessive white sugars, Aashish set out to curate a premium alternative.
                  </p>
                  <p>
                    We roast the beans in single batches at optimal profiles to protect the highly delicate flavonoids, antioxidant properties, and natural essential chocolate oils. Then, they are micronized into an ultra-soluble powder that blends seamlessly without grit.
                  </p>
                </div>
                <div className="rounded-2xl overflow-hidden aspect-video shadow-lg">
                  <img
                    src="https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=600&q=80"
                    alt="Fine Chocolate Dusting"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="border-t border-stone-900 pt-8 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div className="rounded-2xl overflow-hidden aspect-video shadow-lg md:order-last">
                  <img
                    src="https://images.unsplash.com/photo-1587132137056-bfbf0166836e?auto=format&fit=crop&w=600&q=80"
                    alt="Artisanal Cocoa Beans"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-4">
                  <p className="font-bold text-amber-300">Responsibly Sourced, Sustainably Packaged</p>
                  <p>
                    We procure our fine cocoa beans directly from family-owned estates in West Africa and India, guaranteeing fair wages for farmers. Every luxury canister of A.S Chocolate Powder RCB is 100% recyclable, reflecting our dedication to protecting environment.
                  </p>
                  <p>
                    Our royal ingredients are fully hand-crafted. Our signature recipes use real Kashmiri saffron strands and premium ground California almonds to build a traditional warmth that heals and energizes.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CONTACT SECTION */}
        {activeTab === "contact" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in duration-300">
            
            {/* Left Info Panel */}
            <div className="bg-stone-900 border border-stone-800 p-6 md:p-8 rounded-2xl space-y-6 shadow-xl">
              <div>
                <h2 className="text-xs uppercase font-black text-amber-400 tracking-wider">Get in Touch</h2>
                <h3 className="text-2xl font-black font-serif uppercase text-stone-100">Contact Aashish Sharma</h3>
                <p className="text-xs text-stone-400 mt-1">Get immediate logistics guidance, recipe collaborations, or wholesale deals.</p>
              </div>

              <div className="space-y-4 text-xs text-stone-300">
                <div className="flex items-center gap-3 bg-stone-950 p-4 rounded-xl border border-stone-800">
                  <Phone className="text-amber-400 w-5 h-5 flex-shrink-0" />
                  <div>
                    <p className="font-bold text-stone-400">Customer Helpline</p>
                    <p className="text-stone-200 mt-0.5 font-mono">{BRAND_INFO.phone}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 bg-stone-950 p-4 rounded-xl border border-stone-800">
                  <Mail className="text-amber-400 w-5 h-5 flex-shrink-0" />
                  <div>
                    <p className="font-bold text-stone-400">Owner Direct Email</p>
                    <p className="text-stone-200 mt-0.5 font-mono">{BRAND_INFO.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 bg-stone-950 p-4 rounded-xl border border-stone-800">
                  <MapPin className="text-amber-400 w-5 h-5 flex-shrink-0" />
                  <div>
                    <p className="font-bold text-stone-400">Corporate HQ Location</p>
                    <p className="text-stone-200 mt-0.5">Ludhiana, Punjab, India - 141001</p>
                  </div>
                </div>
              </div>

              {/* Direct Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={`https://wa.me/918360780792?text=Hello%20A.S%20Chocolate%20Powder%20RCB!%20I%2520want%2520to%2520buy%2520some%2520cocoa%2520powder.`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs py-3.5 rounded-xl uppercase tracking-wider text-center flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <PhoneCall className="w-4 h-4" />
                  WhatsApp Chat
                </a>
                <a
                  href={`tel:${BRAND_INFO.phone}`}
                  className="flex-1 bg-amber-800 hover:bg-amber-900 text-white font-bold text-xs py-3.5 rounded-xl uppercase tracking-wider text-center flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Phone className="w-4 h-4" />
                  Call Now
                </a>
              </div>
            </div>

            {/* Right Map/Contact form Panel */}
            <div className="bg-stone-900 border border-stone-800 rounded-2xl overflow-hidden shadow-xl flex flex-col justify-between">
              {/* Embed Google Map centered around Ludhiana or Punjab */}
              <div className="flex-1 h-64 min-h-[300px] relative">
                <iframe
                  title="Google Maps Location"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1m2!1s0x391a8374627e8a9d%3A0xc159dcfb55fc928!2sLudhiana%2C%20Punjab%2C%20India!5e0!3m2!1sen!2sus!4v1700000000000!5m2!1sen!2sus"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen={false}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="grayscale invert opacity-80"
                />
              </div>

              <div className="p-6 bg-stone-950 border-t border-stone-800 text-center text-xs text-stone-400">
                <p>Feel free to visit our artisan boutique for freshly-ground samples and live milk shake tastings!</p>
              </div>
            </div>

          </div>
        )}

        {/* SECURE ADMIN PANEL */}
        {activeTab === "admin" && (
          <AdminDashboard onProductChange={fetchProductsList} />
        )}

        {/* CHECKOUT SECTION */}
        {activeTab === "checkout" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in duration-300">
            
            {/* Form */}
            <form onSubmit={handlePlaceOrder} className="bg-stone-900 border border-stone-800 p-6 md:p-8 rounded-2xl space-y-6 shadow-xl">
              <div>
                <h3 className="text-xs uppercase font-black text-amber-400 tracking-wider">Invoicing Details</h3>
                <h4 className="text-xl font-black font-serif uppercase text-stone-100">Checkout Dispatch Address</h4>
                <p className="text-[11px] text-stone-400 mt-1">Please enter delivery coordinates accurately for prompt courier fulfillment.</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-stone-300 uppercase mb-1">Full Customer Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your full name"
                    value={checkoutName}
                    onChange={(e) => setCheckoutName(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-800 focus:border-amber-700 rounded-xl px-4 py-2.5 text-xs text-stone-100 placeholder-stone-600 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-stone-300 uppercase mb-1">Mobile Number (Active)</label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. +91 9999999999"
                      value={checkoutMobile}
                      onChange={(e) => setCheckoutMobile(e.target.value)}
                      className="w-full bg-stone-950 border border-stone-800 focus:border-amber-700 rounded-xl px-4 py-2.5 text-xs text-stone-100 placeholder-stone-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-stone-300 uppercase mb-1">Email Address</label>
                    <input
                      type="email"
                      placeholder="e.g. yourname@gmail.com"
                      value={checkoutEmail}
                      onChange={(e) => setCheckoutEmail(e.target.value)}
                      className="w-full bg-stone-950 border border-stone-800 focus:border-amber-700 rounded-xl px-4 py-2.5 text-xs text-stone-100 placeholder-stone-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-stone-300 uppercase mb-1">Full Shipping Street Address</label>
                  <input
                    type="text"
                    required
                    placeholder="House number, Colony, Area street reference..."
                    value={checkoutAddress}
                    onChange={(e) => setCheckoutAddress(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-800 focus:border-amber-700 rounded-xl px-4 py-2.5 text-xs text-stone-100 placeholder-stone-600 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-stone-300 uppercase mb-1">City</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ludhiana"
                      value={checkoutCity}
                      onChange={(e) => setCheckoutCity(e.target.value)}
                      className="w-full bg-stone-950 border border-stone-800 focus:border-amber-700 rounded-xl px-4 py-2.5 text-xs text-stone-100 placeholder-stone-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-stone-300 uppercase mb-1">State</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Punjab"
                      value={checkoutState}
                      onChange={(e) => setCheckoutState(e.target.value)}
                      className="w-full bg-stone-950 border border-stone-800 focus:border-amber-700 rounded-xl px-4 py-2.5 text-xs text-stone-100 placeholder-stone-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-stone-300 uppercase mb-1">PIN Code</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 141001"
                      value={checkoutPin}
                      onChange={(e) => setCheckoutPin(e.target.value)}
                      className="w-full bg-stone-950 border border-stone-800 focus:border-amber-700 rounded-xl px-4 py-2.5 text-xs text-stone-100 placeholder-stone-600 focus:outline-none font-mono"
                    />
                  </div>
                </div>

                {/* Payment method selector */}
                <div className="space-y-3">
                  <label className="block text-[10px] font-bold text-stone-300 uppercase">Select Payment Mode</label>
                  <div className="grid grid-cols-2 gap-3">
                    <div
                      onClick={() => setCheckoutPaymentMethod("COD")}
                      className={`p-4 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                        checkoutPaymentMethod === "COD"
                          ? "bg-amber-900/10 border-amber-500 text-amber-300"
                          : "bg-stone-950 border-stone-800 text-stone-400 hover:text-stone-300"
                      }`}
                    >
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider">Cash on Delivery</p>
                        <p className="text-[10px] opacity-70">Pay when courier arrives</p>
                      </div>
                      <input
                        type="radio"
                        name="payment"
                        checked={checkoutPaymentMethod === "COD"}
                        readOnly
                        className="accent-amber-500"
                      />
                    </div>

                    <div
                      onClick={() => setCheckoutPaymentMethod("UPI")}
                      className={`p-4 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                        checkoutPaymentMethod === "UPI"
                          ? "bg-amber-900/10 border-amber-500 text-amber-300"
                          : "bg-stone-950 border-stone-800 text-stone-400 hover:text-stone-300"
                      }`}
                    >
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider">Online UPI Payment</p>
                        <p className="text-[10px] opacity-70">Scan secure QR instantly</p>
                      </div>
                      <input
                        type="radio"
                        name="payment"
                        checked={checkoutPaymentMethod === "UPI"}
                        readOnly
                        className="accent-amber-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Secure UPI QR Code Generator box */}
                {checkoutPaymentMethod === "UPI" && (
                  <div className="bg-stone-950 p-6 rounded-xl border border-stone-800 flex flex-col items-center text-center space-y-4 animate-in slide-in-from-bottom duration-300">
                    <p className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">Secure QR Scanner</p>
                    
                    {/* Public QR Server CDN Call with direct UPI parameters */}
                    <div className="bg-white p-3.5 rounded-2xl shadow-md">
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&color=2e1a0c&data=${encodeURIComponent(
                          `upi://pay?pa=${BRAND_INFO.upiId}&pn=AS%20Chocolate%20Powder%20RCB&am=${pricingSummary.total}&cu=INR`
                        )}`}
                        alt="UPI Payment QR"
                        referrerPolicy="no-referrer"
                        className="w-40 h-40"
                      />
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs text-stone-300 font-bold">Total Amount to Pay: ₹{pricingSummary.total}</p>
                      <p className="text-[10px] text-stone-400">UPI ID: <span className="font-mono text-amber-300 font-bold">{BRAND_INFO.upiId}</span></p>
                      <p className="text-[9px] text-stone-500 max-w-xs mx-auto">
                        Scan the QR code using BHIM, GooglePay, PhonePe or Paytm. Once verified, click "Confirm Order Placement" below.
                      </p>
                    </div>
                  </div>
                )}

              </div>

              <button
                type="submit"
                id="btn-place-order"
                className="w-full bg-amber-800 hover:bg-amber-900 text-white py-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-md cursor-pointer"
              >
                {checkoutPaymentMethod === "UPI" ? "Confirm Online Order & Pay" : "Place Cash on Delivery Order"}
              </button>
            </form>

            {/* Cart Summary Panel */}
            <div className="bg-stone-900 border border-stone-800 p-6 md:p-8 rounded-2xl space-y-6 shadow-xl h-fit">
              <h3 className="text-xs font-black uppercase text-amber-400 tracking-wider">Order Items</h3>
              
              <div className="divide-y divide-stone-800/40">
                {cartDetails.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center py-3 text-xs">
                    <div className="flex gap-3 items-center">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-stone-950 flex-shrink-0 border border-stone-800">
                        <img
                          src={item.productImage}
                          alt={item.productName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-bold text-stone-200">{item.productName}</p>
                        <p className="text-[10px] text-stone-500">Pack: {item.selectedWeight} | Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <p className="font-mono text-stone-300 font-bold">₹{item.totalPrice}</p>
                  </div>
                ))}
              </div>

              {/* Bill Details */}
              <div className="border-t border-stone-800 pt-4 space-y-2 text-xs">
                <div className="flex justify-between text-stone-400">
                  <span>Bag Subtotal:</span>
                  <span className="font-mono">₹{pricingSummary.subtotal}</span>
                </div>
                {pricingSummary.discount > 0 && (
                  <div className="flex justify-between text-emerald-500 font-bold">
                    <span>Coupon Savings:</span>
                    <span className="font-mono">-₹{pricingSummary.discount}</span>
                  </div>
                )}
                <div className="flex justify-between text-stone-400">
                  <span>GST (18% inclusive):</span>
                  <span className="font-mono">₹{pricingSummary.gst}</span>
                </div>
                <div className="flex justify-between text-stone-400">
                  <span>Shipping Fee:</span>
                  <span className="font-mono">
                    {pricingSummary.shipping === 0 ? (
                      <span className="text-emerald-500 font-bold uppercase">FREE</span>
                    ) : (
                      `₹${pricingSummary.shipping}`
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-amber-400 border-t border-stone-800 pt-3 mt-1">
                  <span>Grand Total:</span>
                  <span className="font-mono text-lg">₹{pricingSummary.total}</span>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* ORDER SUCCESS PAGE */}
        {activeTab === "success" && createdOrder && (
          <div className="max-w-xl mx-auto text-center space-y-6 bg-stone-900 border border-amber-800/20 p-8 md:p-12 rounded-3xl shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="inline-flex bg-amber-900/40 border border-amber-500/30 p-4 rounded-full text-amber-400 mb-2 animate-bounce">
              <CheckCircle2 className="w-10 h-10 text-amber-400" />
            </div>

            <div className="space-y-2">
              <h2 className="text-xs uppercase font-black tracking-widest text-amber-500">Thank you for your order!</h2>
              <h3 className="text-2xl font-black font-serif uppercase text-stone-100">Order Placed Successfully</h3>
              <p className="text-xs text-stone-400 max-w-sm mx-auto">
                We've frothed the cocoa and started packing! Order confirmation details was transmitted to {createdOrder.customer.email}.
              </p>
            </div>

            {/* Order stats card */}
            <div className="bg-stone-950 border border-stone-800 rounded-2xl p-6 text-left space-y-4">
              <div className="flex justify-between border-b border-stone-850 pb-3 text-xs">
                <div>
                  <p className="text-stone-500 font-bold uppercase tracking-wider text-[10px]">Your Order ID</p>
                  <p className="text-sm font-mono font-black text-amber-400 mt-0.5">{createdOrder.id}</p>
                </div>
                <div className="text-right">
                  <p className="text-stone-500 font-bold uppercase tracking-wider text-[10px]">Estimated Delivery</p>
                  <p className="text-xs font-semibold text-stone-200 mt-1">
                    {new Date(createdOrder.estimatedDelivery).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-stone-300">
                <p><span className="font-bold text-stone-400">Total Charged:</span> ₹{createdOrder.total}</p>
                <p><span className="font-bold text-stone-400">Payment Channel:</span> {createdOrder.paymentMethod}</p>
                <p><span className="font-bold text-stone-400">Ship Address:</span> {createdOrder.customer.address}, {createdOrder.customer.city}</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={() => setShowInvoiceModal(true)}
                id="btn-print-receipt-success"
                className="flex-1 bg-amber-800 hover:bg-amber-900 text-white text-xs font-bold py-3.5 rounded-xl uppercase tracking-wider transition-colors cursor-pointer text-center"
              >
                Download Receipt (PDF)
              </button>
              <button
                onClick={() => {
                  setTrackOrderIdInput(createdOrder.id);
                  setTrackedOrder(createdOrder);
                  setActiveTab("track");
                }}
                className="flex-1 bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-bold py-3.5 rounded-xl uppercase tracking-wider transition-colors cursor-pointer text-center"
              >
                Track Live Order
              </button>
            </div>

            <button
              onClick={() => { setActiveTab("shop"); setCreatedOrder(null); }}
              className="text-xs text-amber-400 hover:text-amber-300 font-bold hover:underline cursor-pointer"
            >
              Continue shopping for rich cocoa
            </button>
          </div>
        )}

      </main>

      {/* FOOTER BAR WITH LEGAL INFORMATION */}
      <footer className="bg-stone-950 border-t border-stone-900 text-stone-400 py-12 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          
          <div className="space-y-3">
            <h4 className="text-sm font-black font-serif text-amber-300 uppercase">A.S Chocolate Powder RCB</h4>
            <p className="text-stone-500 leading-relaxed text-[11px]">
              Bringing pure, velvet, nutrient-dense chocolate powders to elevate your daily beverage experiences. Artisanal recipes certified and curated by Aashish Sharma.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs uppercase font-black text-stone-200 tracking-wider">Quick Navigation</h4>
            <ul className="space-y-1 text-[11px]">
              <li><button onClick={() => setActiveTab("shop")} className="hover:text-amber-300 cursor-pointer">Explore Collection</button></li>
              <li><button onClick={() => setActiveTab("track")} className="hover:text-amber-300 cursor-pointer">Track Order</button></li>
              <li><button onClick={() => setActiveTab("about")} className="hover:text-amber-300 cursor-pointer">Our Heritage</button></li>
              <li><button onClick={() => setActiveTab("admin")} className="hover:text-amber-300 cursor-pointer">Admin Terminal</button></li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs uppercase font-black text-stone-200 tracking-wider">Customer Care</h4>
            <ul className="space-y-1 text-[11px] font-mono">
              <li>📞 Helpline: {BRAND_INFO.phone}</li>
              <li>✉️ Email: {BRAND_INFO.email}</li>
              <li>🏦 UPI: {BRAND_INFO.upiId}</li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs uppercase font-black text-stone-200 tracking-wider">Legal Terms</h4>
            <ul className="space-y-1 text-[11px]">
              <li><button onClick={() => setPolicyType("privacy")} className="hover:text-amber-300 cursor-pointer">Privacy Policy</button></li>
              <li><button onClick={() => setPolicyType("terms")} className="hover:text-amber-300 cursor-pointer">Terms & Conditions</button></li>
              <li><button onClick={() => setPolicyType("refund")} className="hover:text-amber-300 cursor-pointer">Return & Refund Policy</button></li>
            </ul>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-stone-900/60 pt-6 text-center text-stone-600 text-[10px]">
          <p>© 2026 A.S Chocolate Powder RCB. All Rights Reserved. Managed and Roasted by Aashish Sharma.</p>
        </div>
      </footer>

      {/* FLOAT BARISTA AI CHAT DRAWER */}
      <AIChatDrawer currentCart={cartDetails} />

      {/* SHOPPING CART OVERLAY FLYOUT */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden text-stone-900">
          <div className="absolute inset-0 bg-stone-950/60 backdrop-blur-sm transition-opacity" onClick={() => setIsCartOpen(false)} />
          
          <div className="absolute inset-y-0 right-0 max-w-full flex">
            <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col h-full overflow-hidden animate-in slide-in-from-right duration-300">
              
              {/* Header */}
              <div className="bg-stone-50 border-b border-stone-200 px-4 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="text-amber-800 w-5 h-5" />
                  <h3 className="text-sm font-black uppercase text-stone-800 tracking-wider">Your Shopping Bag</h3>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="text-stone-400 hover:text-stone-700 p-1 rounded-full cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Items List */}
              <div className="flex-1 p-4 overflow-y-auto space-y-4">
                {cartDetails.map((item, idx) => (
                  <div key={idx} className="flex gap-3 border-b border-stone-100 pb-3 text-xs justify-between">
                    <div className="flex gap-3">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-stone-100 border border-stone-200 flex-shrink-0">
                        <img
                          src={item.productImage}
                          alt={item.productName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="space-y-1">
                        <p className="font-bold text-stone-800 leading-tight">{item.productName}</p>
                        <p className="text-[10px] text-stone-400">Weight pack: <span className="font-semibold text-amber-800 font-mono">{item.selectedWeight}</span></p>
                        
                        {/* Quantity Counter */}
                        <div className="flex items-center gap-1.5 pt-1">
                          <button
                            onClick={() => updateCartQty(item.productId, item.selectedWeight, item.quantity - 1)}
                            className="bg-stone-100 hover:bg-stone-200 p-1 rounded cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-bold font-mono text-stone-700 min-w-4 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateCartQty(item.productId, item.selectedWeight, item.quantity + 1)}
                            className="bg-stone-100 hover:bg-stone-200 p-1 rounded cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="text-right flex flex-col justify-between">
                      <p className="font-mono text-stone-800 font-bold">₹{item.totalPrice}</p>
                      <button
                        onClick={() => updateCartQty(item.productId, item.selectedWeight, 0)}
                        className="text-red-500 hover:text-red-700 text-[10px] hover:underline cursor-pointer flex items-center gap-0.5 justify-end"
                      >
                        <Trash2 className="w-3 h-3" /> Remove
                      </button>
                    </div>
                  </div>
                ))}

                {cart.length === 0 && (
                  <div className="text-center py-16 space-y-3">
                    <ShoppingCart className="w-12 h-12 text-stone-300 mx-auto" />
                    <p className="text-stone-500 text-xs italic">Your chocolate shopping bag is currently empty.</p>
                    <button
                      onClick={() => { setIsCartOpen(false); setActiveTab("shop"); }}
                      className="bg-amber-800 hover:bg-amber-900 text-white text-xs font-bold px-4 py-2 rounded-xl uppercase tracking-wider transition-all cursor-pointer"
                    >
                      Browse catalog
                    </button>
                  </div>
                )}
              </div>

              {/* Promo code area */}
              {cart.length > 0 && (
                <div className="p-4 bg-stone-50 border-t border-stone-200 space-y-3">
                  <p className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Apply Promo Voucher</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. ASGOLD10"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      className="flex-1 bg-white border border-stone-300 focus:border-amber-800 rounded-xl px-3 py-2 text-xs text-stone-800 focus:outline-none placeholder-stone-400 font-mono"
                    />
                    <button
                      onClick={handleApplyCoupon}
                      className="bg-amber-800 hover:bg-amber-900 text-white text-xs font-bold px-4 py-2 rounded-xl uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>

                  {couponError && <p className="text-[10px] text-red-500 font-semibold">{couponError}</p>}
                  {couponSuccess && <p className="text-[10px] text-emerald-600 font-semibold">{couponSuccess}</p>}
                </div>
              )}

              {/* Checkout pricing details */}
              {cart.length > 0 && (
                <div className="p-4 border-t border-stone-200 space-y-4 bg-white">
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between text-stone-500">
                      <span>Bag Subtotal:</span>
                      <span className="font-mono">₹{pricingSummary.subtotal}</span>
                    </div>
                    {pricingSummary.discount > 0 && (
                      <div className="flex justify-between text-emerald-600 font-bold">
                        <span>Voucher Discount:</span>
                        <span className="font-mono">-₹{pricingSummary.discount}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-stone-500">
                      <span>Inclusive GST (18%):</span>
                      <span className="font-mono">₹{pricingSummary.gst}</span>
                    </div>
                    <div className="flex justify-between text-stone-500">
                      <span>Delivery Shipping:</span>
                      <span className="font-mono">
                        {pricingSummary.shipping === 0 ? (
                          <span className="text-emerald-600 font-bold uppercase">FREE</span>
                        ) : (
                          `₹${pricingSummary.shipping}`
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm font-bold text-amber-900 border-t border-stone-200 pt-3 mt-1">
                      <span>Total Amount:</span>
                      <span className="font-mono text-base">₹{pricingSummary.total}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      setActiveTab("checkout");
                    }}
                    id="btn-go-to-checkout"
                    className="w-full bg-amber-800 hover:bg-amber-900 text-white py-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all text-center cursor-pointer shadow-md block"
                  >
                    Proceed to Checkout
                  </button>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* DETAIL MODAL FOR SELECTED PRODUCT */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-stone-900 border border-amber-800/20 text-stone-100 rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col md:flex-row animate-in fade-in zoom-in-95 duration-200 max-h-[90vh]">
            
            {/* Left Image Section */}
            <div className="w-full md:w-1/2 p-6 flex flex-col justify-between bg-stone-950/40">
              <div className="space-y-4">
                <div className="relative rounded-2xl overflow-hidden aspect-square bg-stone-950 border border-stone-850">
                  <img
                    src={selectedProduct.images[selectedProductImageIdx] || selectedProduct.images[0]}
                    alt={selectedProduct.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Switcher list */}
                <div className="flex gap-2">
                  {selectedProduct.images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedProductImageIdx(i)}
                      className={`w-14 h-14 rounded-lg overflow-hidden border transition-all cursor-pointer ${
                        selectedProductImageIdx === i ? "border-amber-500 scale-105" : "border-stone-800 opacity-60"
                      }`}
                    >
                      <img src={img} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Close Button mobile helpful */}
              <button
                onClick={() => setSelectedProduct(null)}
                className="mt-6 w-full border border-stone-800 hover:bg-stone-800 text-stone-300 py-2.5 rounded-xl text-xs font-bold uppercase transition-colors cursor-pointer hidden md:block"
              >
                Close details
              </button>
            </div>

            {/* Right Information Section */}
            <div className="w-full md:w-1/2 p-6 md:p-8 overflow-y-auto space-y-6 flex-1 max-h-[80vh] md:max-h-[90vh] text-xs">
              <div className="flex justify-between items-start">
                <div>
                  <span className="bg-amber-900/40 text-amber-300 text-[9px] font-bold uppercase px-2 py-0.5 rounded-full border border-amber-800/30 font-mono">
                    {selectedProduct.category}
                  </span>
                  <h3 className="text-xl font-serif font-black uppercase text-stone-100 mt-1 leading-tight">
                    {selectedProduct.name}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="text-stone-400 hover:text-white p-1 rounded-full hover:bg-stone-800 cursor-pointer md:hidden"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Rating stars */}
              <div className="flex items-center gap-2">
                <div className="flex text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < Math.floor(selectedProduct.rating) ? "fill-amber-400" : ""}`} />
                  ))}
                </div>
                <span className="font-bold text-stone-300 font-mono">{selectedProduct.rating} / 5.0 Rating</span>
              </div>

              <div className="space-y-2">
                <p className="text-stone-300 leading-relaxed">{selectedProduct.longDescription || selectedProduct.description}</p>
              </div>

              {/* Weight Packs options */}
              <div className="space-y-2 border-t border-stone-850 pt-4">
                <p className="font-bold text-stone-300 uppercase tracking-wider text-[10px]">Select Package Weight</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {selectedProduct.weights.map((w) => (
                    <button
                      key={w.weight}
                      onClick={() => setSelectedProductWeight(w.weight)}
                      className={`p-2.5 rounded-xl text-center border transition-all cursor-pointer ${
                        selectedProductWeight === w.weight
                          ? "bg-amber-800 border-amber-500 text-white font-bold"
                          : "bg-stone-950 border-stone-850 text-stone-400 hover:text-stone-200"
                      }`}
                    >
                      <p className="text-xs font-mono">{w.weight}</p>
                      <p className="text-[10px] mt-0.5 text-amber-400">₹{w.price}</p>
                    </button>
                  ))}
                </div>

                {/* Stock Warning indicator */}
                {selectedProductWeight && (
                  <p className="text-[10px] text-stone-400">
                    Warehouse Status:{" "}
                    {(() => {
                      const opt = selectedProduct.weights.find((w) => w.weight === selectedProductWeight);
                      if (!opt || opt.stock <= 0) return <span className="text-red-500 font-bold">OUT OF STOCK (Curing new batch)</span>;
                      if (opt.stock < 10) return <span className="text-amber-500 font-bold">Only {opt.stock} packs left! Order soon.</span>;
                      return <span className="text-emerald-500 font-bold">In Stock ({opt.stock} ready for dispatch)</span>;
                    })()}
                  </p>
                )}
              </div>

              {/* Dynamic Price Display & Quantity */}
              <div className="flex items-center justify-between bg-stone-950 p-4 rounded-xl border border-stone-850">
                <div>
                  <p className="text-[10px] uppercase font-bold text-stone-400">Computed Price</p>
                  <p className="text-xl font-bold font-mono text-amber-400 mt-0.5">
                    ₹
                    {(selectedProduct.weights.find((w) => w.weight === selectedProductWeight)?.price ||
                      selectedProduct.price) * detailQuantity}
                  </p>
                </div>

                {/* Quantity selector */}
                <div className="space-y-1 text-right">
                  <p className="text-[10px] uppercase font-bold text-stone-400">Quantity</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <button
                      onClick={() => setDetailQuantity(Math.max(1, detailQuantity - 1))}
                      className="bg-stone-800 hover:bg-stone-700 p-1.5 rounded-lg cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-bold text-sm min-w-6 text-center font-mono text-stone-200">{detailQuantity}</span>
                    <button
                      onClick={() => setDetailQuantity(detailQuantity + 1)}
                      className="bg-stone-800 hover:bg-stone-700 p-1.5 rounded-lg cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Ingredients & Directions lists */}
              {selectedProduct.ingredients && selectedProduct.ingredients.length > 0 && (
                <div className="space-y-1.5 border-t border-stone-850 pt-4">
                  <p className="font-bold text-stone-300 uppercase tracking-wider text-[10px]">Pure Royal Ingredients</p>
                  <p className="text-[11px] text-stone-400 leading-relaxed">
                    {selectedProduct.ingredients.join(", ")}
                  </p>
                </div>
              )}

              {selectedProduct.usageDirections && selectedProduct.usageDirections.length > 0 && (
                <div className="space-y-1.5 border-t border-stone-850 pt-4">
                  <p className="font-bold text-stone-300 uppercase tracking-wider text-[10px]">Preparation Guidelines</p>
                  <ol className="list-decimal list-inside space-y-1 text-[11px] text-stone-400">
                    {selectedProduct.usageDirections.map((dir, dIdx) => (
                      <li key={dIdx}>{dir}</li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => {
                    addToCart(selectedProduct.id, selectedProductWeight, detailQuantity);
                    setSelectedProduct(null);
                  }}
                  id="btn-add-to-cart-modal"
                  className="flex-1 bg-amber-800 hover:bg-amber-900 text-white font-bold py-3 rounded-xl uppercase tracking-wider transition-all cursor-pointer"
                >
                  Add to Bag
                </button>
                <button
                  onClick={() => {
                    // Quick Buy
                    addToCart(selectedProduct.id, selectedProductWeight, detailQuantity);
                    setSelectedProduct(null);
                    setIsCartOpen(false);
                    setActiveTab("checkout");
                  }}
                  className="flex-1 bg-red-800 hover:bg-red-900 text-white font-bold py-3 rounded-xl uppercase tracking-wider transition-all cursor-pointer"
                >
                  Buy Now
                </button>
              </div>

              {/* Product Reviews & Rating Submissions block */}
              <div className="space-y-4 border-t border-stone-850 pt-6">
                <h4 className="font-bold text-stone-200 uppercase tracking-wider text-[10px]">Customer Feedback & Reviews</h4>
                
                {/* Form to submit a review */}
                <form onSubmit={handleAddReview} className="bg-stone-950/40 p-4 rounded-2xl border border-stone-850 space-y-3">
                  <p className="font-bold text-stone-300 text-[10px] uppercase">Leave Your Honest Review</p>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Your Name"
                      value={reviewName}
                      onChange={(e) => setReviewName(e.target.value)}
                      className="bg-stone-900 border border-stone-800 rounded-lg p-2 text-xs focus:outline-none focus:border-amber-700"
                    />
                    <select
                      value={reviewRating}
                      onChange={(e) => setReviewRating(Number(e.target.value))}
                      className="bg-stone-900 border border-stone-800 rounded-lg p-2 text-xs focus:outline-none"
                    >
                      <option value={5}>⭐⭐⭐⭐⭐ (5 Star)</option>
                      <option value={4}>⭐⭐⭐⭐ (4 Star)</option>
                      <option value={3}>⭐⭐⭐ (3 Star)</option>
                      <option value={2}>⭐⭐ (2 Star)</option>
                      <option value={1}>⭐ (1 Star)</option>
                    </select>
                  </div>

                  <input
                    type="text"
                    required
                    placeholder="Describe your taste test experience..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="w-full bg-stone-900 border border-stone-800 rounded-lg p-2 text-xs focus:outline-none focus:border-amber-700"
                  />

                  <button
                    type="submit"
                    className="bg-stone-800 hover:bg-amber-800 hover:text-white text-stone-300 text-[10px] uppercase font-bold py-1.5 px-3 rounded-lg transition-colors cursor-pointer"
                  >
                    Submit Review
                  </button>
                </form>

                {/* Display reviews */}
                <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
                  {selectedProduct.reviews.map((rev) => (
                    <div key={rev.id} className="bg-stone-950/30 p-3 rounded-xl border border-stone-850/60 text-[11px] space-y-1">
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="font-bold text-stone-300">{rev.userName}</span>
                        <span className="text-stone-500 font-mono">{rev.date}</span>
                      </div>
                      <div className="flex text-amber-400 text-[10px] gap-0.5">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                        ))}
                      </div>
                      <p className="text-stone-400 leading-relaxed italic">"{rev.comment}"</p>
                    </div>
                  ))}
                  {selectedProduct.reviews.length === 0 && (
                    <p className="text-stone-500 text-xs italic text-center py-4">No reviews yet. Be the first to review Aashish's masterpiece blend!</p>
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* DYNAMIC RECEIPT / INVOICE MODAL VIEW */}
      {showInvoiceModal && createdOrder && (
        <InvoiceView order={createdOrder} onClose={() => setShowInvoiceModal(false)} />
      )}

      {/* POLICY POPUP MODAL (Privacy, Terms, Refunds) */}
      {policyType && (
        <div className="fixed inset-0 z-50 bg-stone-950/65 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-stone-900 border border-amber-800/20 text-stone-100 rounded-3xl w-full max-w-2xl p-6 md:p-8 space-y-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-start border-b border-stone-800 pb-3">
              <h3 className="text-base font-serif font-black uppercase text-amber-400">
                {policyType === "privacy" && "Privacy & Data Policy"}
                {policyType === "terms" && "Terms of Wholesale & Retail Usage"}
                {policyType === "refund" && "Returns, Cancellations & Refund Policies"}
              </h3>
              <button onClick={() => setPolicyType(null)} className="text-stone-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-stone-300 space-y-4 max-h-[50vh] overflow-y-auto leading-relaxed pr-2">
              {policyType === "privacy" && (
                <>
                  <p className="font-bold text-stone-200">1. Information Collection</p>
                  <p>We respect customer privacy extremely seriously. When placing orders on A.S Chocolate Powder RCB platform, we collect credentials like Full Name, phone number, email address, physical coordinates and PIN codes exclusively for shipping and tracking confirmations.</p>
                  <p className="font-bold text-stone-200">2. Data Security</p>
                  <p>All client credentials are encrypted and finessed through our Node/Express secure network parameters. We never transmit customer phone numbers or order logs to third-party marketing brokers. Aashish Sharma's business values user security.</p>
                </>
              )}

              {policyType === "terms" && (
                <>
                  <p className="font-bold text-stone-200">1. Commercial Terms</p>
                  <p>By using A.S Chocolate Powder RCB boutique, you accept the specified pricing catalogs. Any discount coupon codes like ASGOLD10 can only be applied to eligible orders conforming to the specified minimum purchasing amounts.</p>
                  <p className="font-bold text-stone-200">2. Delivery Guidelines</p>
                  <p>We target delivery within 4-6 business days in Ludhiana, Punjab, and other major states. Customers will be alerted prior to courier dispatch. Ensure active phone coverage to prevent order returns.</p>
                </>
              )}

              {policyType === "refund" && (
                <>
                  <p className="font-bold text-stone-200">1. Instant Cancellations</p>
                  <p>Customers can cancel their pending orders instantly from the Track Order interface before product shipment. Once the status is updated to Shipped, the order becomes ineligible for cancellation.</p>
                  <p className="font-bold text-stone-200">2. Returns & Food Policy</p>
                  <p>Since chocolate powder is an artisanal consumable, we accept returns only if the canister seal is found broken during transport or incorrect blend variants are shipped. Refund is dispatched to UPI source within 48 hours.</p>
                </>
              )}
            </div>

            <button
              onClick={() => setPolicyType(null)}
              className="w-full bg-amber-800 hover:bg-amber-900 text-white text-xs font-bold py-2.5 rounded-xl uppercase transition-colors cursor-pointer"
            >
              Understand & Accept Terms
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
