import React, { useState, useEffect } from "react";
import { Product, Order, WeightOption } from "../types";
import { 
  Lock, LayoutDashboard, ClipboardList, Database, LogOut, 
  Trash2, Edit, Plus, CheckCircle, ShieldAlert, TrendingUp, Users, ShoppingBag, XCircle 
} from "lucide-react";

interface AdminDashboardProps {
  onProductChange: () => void;
}

export default function AdminDashboard({ onProductChange }: AdminDashboardProps) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [activeTab, setActiveTab] = useState<"dashboard" | "orders" | "inventory" | "cancelled">("dashboard");

  // REST state
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // New/Edit product form state
  const [isEditing, setIsEditing] = useState(false);
  const [editProductId, setEditProductId] = useState<string | null>(null);
  const [formName, setFormName] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formLongDesc, setFormLongDesc] = useState("");
  const [formCategory, setFormCategory] = useState("Signature Blends");
  const [formPrice, setFormPrice] = useState(299);
  const [formWeights, setFormWeights] = useState<WeightOption[]>([
    { weight: "100g", price: 149, stock: 50 },
    { weight: "250g", price: 299, stock: 50 },
    { weight: "500g", price: 549, stock: 50 },
    { weight: "1kg", price: 999, stock: 50 }
  ]);
  const [formIsBestSeller, setFormIsBestSeller] = useState(false);
  const [formIsNewArrival, setFormIsNewArrival] = useState(false);
  const [formIsFeatured, setFormIsFeatured] = useState(false);

  // Fetch data
  const fetchData = async () => {
    setLoading(true);
    try {
      const prodRes = await fetch("/api/products");
      const prodData = await prodRes.json();
      setProducts(prodData);

      const ordRes = await fetch("/api/orders");
      const ordData = await ordRes.json();
      setOrders(ordData);
    } catch (err) {
      console.error("Error fetching admin data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchData();
    }
  }, [isLoggedIn]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      if (!res.ok) {
        throw new Error("Invalid username or password");
      }

      setIsLoggedIn(true);
    } catch (err: any) {
      setLoginError(err.message || "Login failed");
    }
  };

  // Status updates
  const handleOrderStatusChange = async (orderId: string, status: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  // Product CRUD
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      name: formName,
      description: formDescription,
      longDescription: formLongDesc,
      category: formCategory,
      price: Number(formPrice),
      weights: formWeights,
      isBestSeller: formIsBestSeller,
      isNewArrival: formIsNewArrival,
      featured: formIsFeatured
    };

    try {
      let res;
      if (editProductId) {
        // Edit
        res = await fetch(`/api/products/${editProductId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      } else {
        // Add
        res = await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      }

      if (res.ok) {
        resetForm();
        fetchData();
        onProductChange(); // Alert parent
      }
    } catch (err) {
      console.error("Failed to save product:", err);
    }
  };

  const handleEditProductClick = (product: Product) => {
    setEditProductId(product.id);
    setFormName(product.name);
    setFormDescription(product.description);
    setFormLongDesc(product.longDescription || "");
    setFormCategory(product.category);
    setFormPrice(product.price);
    setFormWeights(product.weights);
    setFormIsBestSeller(!!product.isBestSeller);
    setFormIsNewArrival(!!product.isNewArrival);
    setFormIsFeatured(!!product.featured);
    setIsEditing(true);
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: "DELETE"
      });
      if (res.ok) {
        fetchData();
        onProductChange();
      }
    } catch (err) {
      console.error("Failed to delete product:", err);
    }
  };

  const resetForm = () => {
    setEditProductId(null);
    setFormName("");
    setFormDescription("");
    setFormLongDesc("");
    setFormCategory("Signature Blends");
    setFormPrice(299);
    setFormWeights([
      { weight: "100g", price: 149, stock: 50 },
      { weight: "250g", price: 299, stock: 50 },
      { weight: "500g", price: 549, stock: 50 },
      { weight: "1kg", price: 999, stock: 50 }
    ]);
    setFormIsBestSeller(false);
    setFormIsNewArrival(false);
    setFormIsFeatured(false);
    setIsEditing(false);
  };

  const updateWeightOption = (idx: number, field: keyof WeightOption, val: any) => {
    const updated = [...formWeights];
    updated[idx] = {
      ...updated[idx],
      [field]: field === "weight" ? val : Number(val)
    };
    setFormWeights(updated);
  };

  // KPIs calculations
  const totalRevenue = orders
    .filter(o => o.orderStatus !== "Cancelled")
    .reduce((sum, o) => sum + o.total, 0);

  const totalOrdersCount = orders.length;
  const cancelledOrdersCount = orders.filter(o => o.orderStatus === "Cancelled").length;
  const avgOrderValue = totalOrdersCount > 0 ? Math.round(totalRevenue / (totalOrdersCount - cancelledOrdersCount || 1)) : 0;

  if (!isLoggedIn) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full bg-stone-900 border border-amber-800/20 rounded-2xl p-8 shadow-2xl">
          <div className="flex flex-col items-center mb-6">
            <div className="bg-amber-900/40 p-4 rounded-full border border-amber-500/30 mb-2">
              <Lock className="w-8 h-8 text-amber-400" />
            </div>
            <h2 className="text-xl font-black font-serif text-amber-100 uppercase tracking-wider">AASHISH SHARMA ADMIN PORTAL</h2>
            <p className="text-xs text-stone-400">Enter secure admin keys to verify credentials</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-stone-300 uppercase mb-1">Admin Username</label>
              <input
                type="text"
                required
                placeholder="e.g. aashish"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-stone-950 border border-stone-800 focus:border-amber-700 rounded-xl px-4 py-2.5 text-xs text-stone-100 placeholder-stone-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-300 uppercase mb-1">Secret PIN / Password</label>
              <input
                type="password"
                required
                placeholder="e.g. rcb2026"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-stone-950 border border-stone-800 focus:border-amber-700 rounded-xl px-4 py-2.5 text-xs text-stone-100 placeholder-stone-600 focus:outline-none"
              />
            </div>

            {loginError && (
              <p className="text-xs text-red-500 font-semibold bg-red-950/40 border border-red-900/50 rounded-lg p-2.5 text-center">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              id="btn-admin-login-submit"
              className="w-full bg-amber-800 hover:bg-amber-900 text-amber-50 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-md cursor-pointer"
            >
              Sign In to Terminal
            </button>
          </form>
          <div className="mt-6 text-center text-[10px] text-stone-500">
            Authorized administrative access strictly. All session handshakes logged to A.S Cocoa server.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-stone-950 text-stone-100 border border-stone-900 rounded-2xl overflow-hidden shadow-2xl p-6 md:p-8 animate-in fade-in duration-300">
      
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-900 pb-6 mb-8">
        <div>
          <h2 className="text-2xl font-black font-serif text-amber-400 tracking-tight flex items-center gap-2 uppercase">
            <span>A.S Chocolate Admin Station</span>
            <span className="bg-amber-900/50 border border-amber-500/20 text-amber-300 text-[10px] px-2 py-0.5 rounded-full uppercase font-mono font-normal">Terminal Online</span>
          </h2>
          <p className="text-xs text-stone-400">Configure catalog options, update processing status, and assess sales reports.</p>
        </div>
        <button
          onClick={() => setIsLoggedIn(false)}
          className="flex items-center gap-2 bg-stone-900 hover:bg-red-900/40 border border-stone-800 hover:border-red-900/50 text-stone-300 hover:text-red-400 px-4 py-2 rounded-xl text-xs font-bold transition-all self-start md:self-center cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Lock Dashboard
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-stone-900 mb-6 overflow-x-auto gap-2">
        <button
          onClick={() => { setActiveTab("dashboard"); setIsEditing(false); }}
          className={`flex items-center gap-2 px-4 py-3 text-xs font-black uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
            activeTab === "dashboard" ? "border-amber-500 text-amber-400" : "border-transparent text-stone-400 hover:text-stone-200"
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          Overview
        </button>
        <button
          onClick={() => { setActiveTab("orders"); setIsEditing(false); }}
          className={`flex items-center gap-2 px-4 py-3 text-xs font-black uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
            activeTab === "orders" ? "border-amber-500 text-amber-400" : "border-transparent text-stone-400 hover:text-stone-200"
          }`}
        >
          <ClipboardList className="w-4 h-4" />
          Manage Orders ({orders.filter(o => o.orderStatus !== "Cancelled").length})
        </button>
        <button
          onClick={() => { setActiveTab("cancelled"); setIsEditing(false); }}
          className={`flex items-center gap-2 px-4 py-3 text-xs font-black uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
            activeTab === "cancelled" ? "border-amber-500 text-amber-400" : "border-transparent text-stone-400 hover:text-stone-200"
          }`}
        >
          <XCircle className="w-4 h-4" />
          Cancelled Orders ({cancelledOrdersCount})
        </button>
        <button
          onClick={() => { setActiveTab("inventory"); setIsEditing(false); }}
          className={`flex items-center gap-2 px-4 py-3 text-xs font-black uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
            activeTab === "inventory" ? "border-amber-500 text-amber-400" : "border-transparent text-stone-400 hover:text-stone-200"
          }`}
        >
          <Database className="w-4 h-4" />
          Inventory Catalog ({products.length})
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-stone-500 text-xs animate-pulse">
          Retrieving real-time data from A.S database...
        </div>
      ) : (
        <>
          {/* TAB 1: OVERVIEW DASHBOARD */}
          {activeTab === "dashboard" && (
            <div className="space-y-8 animate-in fade-in duration-300">
              {/* Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-stone-900 border border-stone-800 p-5 rounded-xl flex items-center justify-between">
                  <div>
                    <p className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">Gross Sales</p>
                    <h4 className="text-2xl font-black text-amber-400 font-mono mt-1">₹{totalRevenue.toLocaleString()}</h4>
                  </div>
                  <div className="bg-amber-900/20 border border-amber-800/30 p-3 rounded-full text-amber-400">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                </div>

                <div className="bg-stone-900 border border-stone-800 p-5 rounded-xl flex items-center justify-between">
                  <div>
                    <p className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">Total Orders</p>
                    <h4 className="text-2xl font-black text-amber-400 font-mono mt-1">{totalOrdersCount}</h4>
                  </div>
                  <div className="bg-amber-900/20 border border-amber-800/30 p-3 rounded-full text-amber-400">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                </div>

                <div className="bg-stone-900 border border-stone-800 p-5 rounded-xl flex items-center justify-between">
                  <div>
                    <p className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">Average Order Value</p>
                    <h4 className="text-2xl font-black text-amber-400 font-mono mt-1">₹{avgOrderValue}</h4>
                  </div>
                  <div className="bg-amber-900/20 border border-amber-800/30 p-3 rounded-full text-amber-400">
                    <Users className="w-6 h-6" />
                  </div>
                </div>

                <div className="bg-stone-900 border border-stone-800 p-5 rounded-xl flex items-center justify-between">
                  <div>
                    <p className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">Active Inventory</p>
                    <h4 className="text-2xl font-black text-amber-400 font-mono mt-1">{products.length} Items</h4>
                  </div>
                  <div className="bg-amber-900/20 border border-amber-800/30 p-3 rounded-full text-amber-400">
                    <Database className="w-6 h-6" />
                  </div>
                </div>
              </div>

              {/* Recent Orders Overview */}
              <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
                <h3 className="text-xs font-black uppercase text-amber-400 tracking-wider mb-4">Latest Inbound Orders</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-stone-300">
                    <thead>
                      <tr className="border-b border-stone-800 text-stone-400 uppercase tracking-wider text-[10px] font-bold">
                        <th className="py-3 px-2">Order ID</th>
                        <th className="py-3 px-2">Customer</th>
                        <th className="py-3 px-2">Items</th>
                        <th className="py-3 px-2 text-right">Total Amount</th>
                        <th className="py-3 px-2 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-800/40">
                      {orders.slice(-5).reverse().map((o, idx) => (
                        <tr key={idx} className="hover:bg-stone-950/40">
                          <td className="py-3 px-2 font-mono font-bold text-amber-400">{o.id}</td>
                          <td className="py-3 px-2">{o.customer.name}</td>
                          <td className="py-3 px-2 truncate max-w-xs">
                            {o.items.map(i => `${i.productName} (${i.selectedWeight}) x${i.quantity}`).join(", ")}
                          </td>
                          <td className="py-3 px-2 text-right font-mono text-stone-200">₹{o.total}</td>
                          <td className="py-3 px-2 text-center">
                            <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${
                              o.orderStatus === "Cancelled" ? "bg-red-950 border border-red-900/40 text-red-400" :
                              o.orderStatus === "Delivered" ? "bg-emerald-950 border border-emerald-900/40 text-emerald-400" :
                              "bg-amber-950 border border-amber-900/40 text-amber-400"
                            }`}>
                              {o.orderStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {orders.length === 0 && (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-stone-500 italic">No orders received yet. Launch campaigns!</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MANAGE ACTIVE ORDERS */}
          {activeTab === "orders" && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
                <h3 className="text-xs font-black uppercase text-amber-400 tracking-wider mb-4">Inbound Active Orders List</h3>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-stone-300">
                    <thead>
                      <tr className="border-b border-stone-800 text-stone-400 uppercase tracking-wider text-[10px] font-bold">
                        <th className="py-3 px-2">Order Meta</th>
                        <th className="py-3 px-2">Customer Invoicing & Dispatch Address</th>
                        <th className="py-3 px-2">Ordered Products</th>
                        <th className="py-3 px-2 text-right">Pricing details</th>
                        <th className="py-3 px-2 text-center">Status Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-800/40">
                      {orders
                        .filter(o => o.orderStatus !== "Cancelled")
                        .reverse()
                        .map((o, idx) => (
                          <tr key={idx} className="hover:bg-stone-950/40 align-top">
                            {/* Meta */}
                            <td className="py-4 px-2 space-y-1">
                              <p className="font-mono font-bold text-amber-400 text-sm">{o.id}</p>
                              <p className="text-[10px] text-stone-500">{new Date(o.createdAt).toLocaleString()}</p>
                              <p className="text-[10px] text-stone-400 font-bold bg-stone-950 px-2 py-0.5 rounded border border-stone-800 inline-block">
                                Pay: {o.paymentMethod} ({o.paymentStatus})
                              </p>
                            </td>

                            {/* Customer info */}
                            <td className="py-4 px-2 space-y-1 max-w-xs">
                              <p className="font-bold text-stone-200">{o.customer.name}</p>
                              <p className="text-[11px] text-amber-300">{o.customer.mobile} | {o.customer.email}</p>
                              <p className="text-stone-400 text-[11px] leading-relaxed">
                                {o.customer.address}, {o.customer.city}, {o.customer.state} - {o.customer.pinCode}
                              </p>
                            </td>

                            {/* Products */}
                            <td className="py-4 px-2 max-w-xs">
                              <ul className="space-y-1">
                                {o.items.map((i, subIdx) => (
                                  <li key={subIdx} className="text-[11px] text-stone-300 list-disc list-inside">
                                    {i.productName} (<span className="text-amber-400">{i.selectedWeight}</span>) x{i.quantity}
                                  </li>
                                ))}
                              </ul>
                            </td>

                            {/* Total bill */}
                            <td className="py-4 px-2 text-right space-y-1 font-mono">
                              <p className="text-stone-400 text-[11px]">Subtotal: ₹{o.subtotal}</p>
                              {o.discount > 0 && <p className="text-emerald-500 text-[10px]">Discount: -₹{o.discount}</p>}
                              <p className="text-stone-300 font-bold">Total: ₹{o.total}</p>
                            </td>

                            {/* Status Change */}
                            <td className="py-4 px-2 text-center">
                              <div className="flex flex-col items-center gap-2">
                                <select
                                  value={o.orderStatus}
                                  onChange={(e) => handleOrderStatusChange(o.id, e.target.value)}
                                  className="bg-stone-950 border border-stone-800 text-stone-300 text-xs px-2.5 py-1.5 rounded-lg focus:outline-none focus:border-amber-600"
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="Confirmed">Confirmed</option>
                                  <option value="Shipped">Shipped</option>
                                  <option value="Delivered">Delivered</option>
                                </select>
                                <button
                                  onClick={async () => {
                                    if (window.confirm(`Force cancel order ${o.id}? Inventory will be restocked.`)) {
                                      const res = await fetch(`/api/orders/${o.id}/cancel`, { method: "POST" });
                                      if (res.ok) fetchData();
                                    }
                                  }}
                                  className="text-[10px] text-red-400 hover:text-red-300 hover:underline cursor-pointer"
                                >
                                  Cancel Order
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      {orders.filter(o => o.orderStatus !== "Cancelled").length === 0 && (
                        <tr>
                          <td colSpan={5} className="py-12 text-center text-stone-500 italic">No active orders found in active database pipeline.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: VIEW CANCELLED ORDERS */}
          {activeTab === "cancelled" && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
                <h3 className="text-xs font-black uppercase text-red-400 tracking-wider mb-4 flex items-center gap-2">
                  <ShieldAlert className="w-4.5 h-4.5" />
                  <span>Archived Cancelled Orders</span>
                </h3>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-stone-300">
                    <thead>
                      <tr className="border-b border-stone-800 text-stone-400 uppercase tracking-wider text-[10px] font-bold">
                        <th className="py-3 px-2">Order ID</th>
                        <th className="py-3 px-2">Customer & Reason</th>
                        <th className="py-3 px-2">Ordered items</th>
                        <th className="py-3 px-2 text-right">Lost Sales</th>
                        <th className="py-3 px-2 text-center">Payment status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-800/40">
                      {orders
                        .filter(o => o.orderStatus === "Cancelled")
                        .reverse()
                        .map((o, idx) => (
                          <tr key={idx} className="hover:bg-stone-950/40 text-stone-400 align-top">
                            <td className="py-4 px-2 font-mono font-bold text-red-400">{o.id}</td>
                            <td className="py-4 px-2 space-y-1">
                              <p className="font-bold text-stone-300">{o.customer.name}</p>
                              <p className="text-[11px]">{o.customer.mobile}</p>
                              <p className="text-[10px] italic text-stone-500">Self-cancelled before shipping</p>
                            </td>
                            <td className="py-4 px-2">
                              {o.items.map((i, subIdx) => (
                                <p key={subIdx} className="text-[11px]">
                                  {i.productName} ({i.selectedWeight}) x{i.quantity}
                                </p>
                              ))}
                            </td>
                            <td className="py-4 px-2 text-right font-mono font-bold text-stone-300">₹{o.total}</td>
                            <td className="py-4 px-2 text-center">
                              <span className="text-[9px] bg-red-950/50 border border-red-900/30 text-red-400 font-bold px-2 py-0.5 rounded">
                                {o.paymentStatus}
                              </span>
                            </td>
                          </tr>
                        ))}
                      {orders.filter(o => o.orderStatus === "Cancelled").length === 0 && (
                        <tr>
                          <td colSpan={5} className="py-12 text-center text-stone-500 italic">No cancelled orders currently registered in archival database. Great work!</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: INVENTORY CATALOG (CRUD) */}
          {activeTab === "inventory" && (
            <div className="space-y-6 animate-in fade-in duration-300">
              
              {/* Product list with action to edit/add */}
              <div className="flex justify-between items-center bg-stone-900 p-4 border border-stone-800 rounded-xl">
                <div>
                  <h3 className="text-xs font-black uppercase text-amber-400 tracking-wider">Configure Cocoa Catalog</h3>
                  <p className="text-[10px] text-stone-400">Add or modify recipes, base prices, weights, and real-time stock parameters.</p>
                </div>
                {!isEditing && (
                  <button
                    onClick={() => { resetForm(); setIsEditing(true); }}
                    className="flex items-center gap-1.5 bg-amber-800 hover:bg-amber-900 text-amber-50 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    New Cocoa Blend
                  </button>
                )}
              </div>

              {/* Form panel */}
              {isEditing && (
                <form onSubmit={handleSaveProduct} className="bg-stone-900 border border-amber-800/20 rounded-xl p-6 space-y-4 animate-in slide-in-from-top duration-300">
                  <h4 className="text-sm font-black font-serif text-amber-400 uppercase">
                    {editProductId ? "Modify Existing Cocoa Product details" : "Add Brand New Premium Cocoa Blend"}
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-stone-400 uppercase mb-1">Blend Name</label>
                      <input
                        type="text"
                        required
                        placeholder="A.S Chocolate Powder RCB – Saffron Deluxe"
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        className="w-full bg-stone-950 border border-stone-800 focus:border-amber-700 rounded-xl px-3.5 py-2 text-xs text-stone-100 placeholder-stone-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-stone-400 uppercase mb-1">Category Category</label>
                      <select
                        value={formCategory}
                        onChange={(e) => setFormCategory(e.target.value)}
                        className="w-full bg-stone-950 border border-stone-800 focus:border-amber-700 rounded-xl px-3.5 py-2 text-xs text-stone-100 focus:outline-none"
                      >
                        <option value="Signature Blends">Signature Blends</option>
                        <option value="Dark Blends">Dark Blends</option>
                        <option value="Flavored Luxury">Flavored Luxury</option>
                        <option value="Heritage Collection">Heritage Collection</option>
                        <option value="Health & Keto">Health & Keto</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-stone-400 uppercase mb-1">Brief Description (Homepage Card)</label>
                      <input
                        type="text"
                        required
                        placeholder="A creamy milk-solids blend with Kashmiri saffron strands..."
                        value={formDescription}
                        onChange={(e) => setFormDescription(e.target.value)}
                        className="w-full bg-stone-950 border border-stone-800 focus:border-amber-700 rounded-xl px-3.5 py-2 text-xs text-stone-100 placeholder-stone-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-stone-400 uppercase mb-1">Base Price (Smallest Weight Unit, ₹)</label>
                      <input
                        type="number"
                        required
                        value={formPrice}
                        onChange={(e) => setFormPrice(Number(e.target.value))}
                        className="w-full bg-stone-950 border border-stone-800 focus:border-amber-700 rounded-xl px-3.5 py-2 text-xs text-stone-100 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-400 uppercase mb-1">Long Elaborate Description (Details Modal)</label>
                    <textarea
                      rows={3}
                      placeholder="Provide full tasting notes, origins of beans, roasting guidelines, and luxury pairings..."
                      value={formLongDesc}
                      onChange={(e) => setFormLongDesc(e.target.value)}
                      className="w-full bg-stone-950 border border-stone-800 focus:border-amber-700 rounded-xl px-3.5 py-2 text-xs text-stone-100 placeholder-stone-600 focus:outline-none"
                    />
                  </div>

                  {/* Weight Configurations */}
                  <div>
                    <label className="block text-xs font-bold text-stone-400 uppercase mb-1">Configure Weight packs, Prices & Stock Inventory</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-1.5">
                      {formWeights.map((w, idx) => (
                        <div key={idx} className="bg-stone-950 p-3 rounded-lg border border-stone-800 space-y-2">
                          <p className="text-[10px] text-amber-500 font-bold uppercase tracking-wider">{w.weight} Pack Options</p>
                          <input
                            type="text"
                            placeholder="Label (e.g. 250g)"
                            value={w.weight}
                            onChange={(e) => updateWeightOption(idx, "weight", e.target.value)}
                            className="w-full bg-stone-900 border border-stone-800 rounded px-2 py-1 text-[11px] text-stone-100 focus:outline-none"
                          />
                          <input
                            type="number"
                            placeholder="Price in ₹"
                            value={w.price}
                            onChange={(e) => updateWeightOption(idx, "price", e.target.value)}
                            className="w-full bg-stone-900 border border-stone-800 rounded px-2 py-1 text-[11px] text-stone-100 focus:outline-none"
                          />
                          <input
                            type="number"
                            placeholder="Stock pieces"
                            value={w.stock}
                            onChange={(e) => updateWeightOption(idx, "stock", e.target.value)}
                            className="w-full bg-stone-900 border border-stone-800 rounded px-2 py-1 text-[11px] text-stone-100 focus:outline-none"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Checkboxes */}
                  <div className="flex flex-wrap gap-4 pt-1.5">
                    <label className="flex items-center gap-2 text-xs text-stone-300 font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formIsBestSeller}
                        onChange={(e) => setFormIsBestSeller(e.target.checked)}
                        className="accent-amber-500"
                      />
                      <span>Mark as Best Seller</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs text-stone-300 font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formIsNewArrival}
                        onChange={(e) => setFormIsNewArrival(e.target.checked)}
                        className="accent-amber-500"
                      />
                      <span>Mark as New Arrival</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs text-stone-300 font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formIsFeatured}
                        onChange={(e) => setFormIsFeatured(e.target.checked)}
                        className="accent-amber-500"
                      />
                      <span>Mark as Featured Product</span>
                    </label>
                  </div>

                  {/* Form actions */}
                  <div className="flex gap-2 pt-2 justify-end">
                    <button
                      type="button"
                      onClick={resetForm}
                      className="bg-stone-800 hover:bg-stone-700 text-stone-300 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer"
                    >
                      Cancel / Reset
                    </button>
                    <button
                      type="submit"
                      className="bg-amber-800 hover:bg-amber-900 text-amber-50 px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer"
                    >
                      {editProductId ? "Save Changes" : "Create New Item"}
                    </button>
                  </div>
                </form>
              )}

              {/* Inventory items list table */}
              <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
                <h3 className="text-xs font-black uppercase text-amber-400 tracking-wider mb-4">Current Products & Warehouse Stocks</h3>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-stone-300">
                    <thead>
                      <tr className="border-b border-stone-800 text-stone-400 uppercase tracking-wider text-[10px] font-bold">
                        <th className="py-3 px-2">Preview details</th>
                        <th className="py-3 px-2">Category Category</th>
                        <th className="py-3 px-2">Packs prices & stock</th>
                        <th className="py-3 px-2 text-center">Badges</th>
                        <th className="py-3 px-2 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-800/40">
                      {products.map((p, idx) => (
                        <tr key={idx} className="hover:bg-stone-950/40 align-middle">
                          {/* Details */}
                          <td className="py-4 px-2 space-y-1 max-w-xs">
                            <p className="font-bold text-stone-100 text-sm">{p.name}</p>
                            <p className="text-[11px] text-stone-400 line-clamp-2 leading-relaxed">{p.description}</p>
                            <p className="text-[10px] text-amber-500 font-mono font-bold">ID: {p.id}</p>
                          </td>

                          {/* Category */}
                          <td className="py-4 px-2">
                            <span className="bg-stone-950 border border-stone-800 px-2.5 py-1 rounded text-[11px] text-stone-300">
                              {p.category}
                            </span>
                          </td>

                          {/* Stocks / Prices */}
                          <td className="py-4 px-2 space-y-1">
                            {p.weights.map((w, subIdx) => (
                              <p key={subIdx} className="text-[11px] text-stone-300">
                                <span className="font-bold text-amber-400">{w.weight}:</span> ₹{w.price} -{" "}
                                <span className={`font-mono font-bold ${w.stock < 10 ? "text-red-500" : "text-emerald-500"}`}>
                                  {w.stock} left
                                </span>
                              </p>
                            ))}
                          </td>

                          {/* Badges */}
                          <td className="py-4 px-2 text-center">
                            <div className="flex flex-col gap-1 items-center">
                              {p.isBestSeller && <span className="bg-amber-900/30 text-amber-400 border border-amber-800/30 text-[9px] px-1.5 py-0.5 rounded font-bold">Best Seller</span>}
                              {p.isNewArrival && <span className="bg-blue-900/30 text-blue-400 border border-blue-800/30 text-[9px] px-1.5 py-0.5 rounded font-bold">New Arrival</span>}
                              {p.featured && <span className="bg-purple-900/30 text-purple-400 border border-purple-800/30 text-[9px] px-1.5 py-0.5 rounded font-bold">Featured</span>}
                            </div>
                          </td>

                          {/* Actions */}
                          <td className="py-4 px-2 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => handleEditProductClick(p)}
                                className="bg-stone-850 hover:bg-amber-800/20 text-stone-300 hover:text-amber-400 p-2 border border-stone-850 hover:border-amber-800/30 rounded-lg transition-colors cursor-pointer"
                                title="Edit Product details"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(p.id)}
                                className="bg-stone-850 hover:bg-red-950/40 text-stone-300 hover:text-red-400 p-2 border border-stone-850 hover:border-red-900/30 rounded-lg transition-colors cursor-pointer"
                                title="Delete Product"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}
        </>
      )}

    </div>
  );
}
