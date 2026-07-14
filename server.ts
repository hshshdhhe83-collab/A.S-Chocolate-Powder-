import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { Product, Order, CustomerDetails, CartItemDetails } from "./src/types";
import { INITIAL_PRODUCTS } from "./src/data";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry header
const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  : null;

// Paths for simple file-based persistence
const DATA_DIR = path.join(process.cwd(), "data");
const PRODUCTS_FILE = path.join(DATA_DIR, "products.json");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

// Memory caches fallback
let products: Product[] = [];
let orders: Order[] = [];

// Ensure persistence directory and files exist
function initPersistence() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (fs.existsSync(PRODUCTS_FILE)) {
      products = JSON.parse(fs.readFileSync(PRODUCTS_FILE, "utf-8"));
    } else {
      products = [...INITIAL_PRODUCTS];
      fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(products, null, 2), "utf-8");
    }

    if (fs.existsSync(ORDERS_FILE)) {
      orders = JSON.parse(fs.readFileSync(ORDERS_FILE, "utf-8"));
    } else {
      orders = [];
      fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2), "utf-8");
    }
    console.log("Persistence initialized successfully.");
  } catch (err) {
    console.error("Error initializing persistence, using in-memory fallbacks:", err);
    products = [...INITIAL_PRODUCTS];
    orders = [];
  }
}

initPersistence();

function saveProducts() {
  try {
    fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(products, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to save products:", err);
  }
}

function saveOrders() {
  try {
    fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to save orders:", err);
  }
}

// Gemini helper to generate custom notifications & content
async function generateGeminiNotificationText(order: Order, type: "NEW_ORDER" | "CANCELLED") {
  if (!ai) {
    return "Gemini API key not configured. Fallback text.";
  }

  const prompt = type === "NEW_ORDER" 
    ? `Generate a beautiful, professional HTML email notification to the business owner, Aashish Sharma, for a NEW ORDER.
       Order Details:
       - Order ID: ${order.id}
       - Customer: ${order.customer.name} (Mobile: ${order.customer.mobile}, Email: ${order.customer.email})
       - Address: ${order.customer.address}, ${order.customer.city}, ${order.customer.state} - ${order.customer.pinCode}
       - Ordered Products: ${order.items.map(i => `${i.productName} (${i.selectedWeight}) x${i.quantity} @ ₹${i.price}`).join(", ")}
       - Discount applied: ₹${order.discount} ${order.couponCode ? `(Coupon: ${order.couponCode})` : ''}
       - GST (18%): ₹${order.gst}
       - Shipping: ₹${order.shipping}
       - Total Amount: ₹${order.total}
       - Payment Method: ${order.paymentMethod}
       - Date: ${order.createdAt}

       Write a highly premium, welcoming, and elegant response containing action steps for dispatch.`
    : `Generate a serious but polite HTML email notification to the business owner, Aashish Sharma, for an ORDER CANCELLATION.
       Order Details:
       - Order ID: ${order.id}
       - Customer: ${order.customer.name} (Mobile: ${order.customer.mobile}, Email: ${order.customer.email})
       - Total Amount: ₹${order.total}
       - Payment Method: ${order.paymentMethod}
       - Cancelled On: ${new Date().toISOString()}

       Instruct the owner to halt fulfillment and update their stock record.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are the premium automated notifications writer for A.S Chocolate Powder RCB, owned by Aashish Sharma.",
      },
    });
    return response.text;
  } catch (err) {
    console.error("Error generating Gemini notification text:", err);
    return `Fallback Notification: Order ${order.id} has been ${type === "NEW_ORDER" ? "placed" : "cancelled"} by ${order.customer.name}. Total amount: ₹${order.total}.`;
  }
}

// ---------------- API ROUTES ----------------

// 1. Get current products
app.get("/api/products", (req, res) => {
  res.json(products);
});

// 2. Add product (admin)
app.post("/api/products", (req, res) => {
  const newProd: Product = {
    id: "prod-" + Math.random().toString(36).substr(2, 9),
    name: req.body.name,
    description: req.body.description,
    longDescription: req.body.longDescription || req.body.description,
    images: req.body.images || ["https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=600&q=80"],
    category: req.body.category || "Signature Blends",
    price: req.body.price || 299,
    weights: req.body.weights || [{ weight: "250g", price: req.body.price || 299, stock: 50 }],
    rating: 5.0,
    reviews: [],
    isBestSeller: !!req.body.isBestSeller,
    isNewArrival: !!req.body.isNewArrival,
    featured: !!req.body.featured,
    ingredients: req.body.ingredients || [],
    usageDirections: req.body.usageDirections || []
  };

  products.push(newProd);
  saveProducts();
  res.status(201).json(newProd);
});

// 3. Edit product (admin)
app.put("/api/products/:id", (req, res) => {
  const { id } = req.params;
  const index = products.findIndex(p => p.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Product not found" });
  }

  products[index] = {
    ...products[index],
    ...req.body
  };
  saveProducts();
  res.json(products[index]);
});

// 4. Delete product (admin)
app.delete("/api/products/:id", (req, res) => {
  const { id } = req.params;
  const index = products.findIndex(p => p.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Product not found" });
  }

  products.splice(index, 1);
  saveProducts();
  res.json({ success: true, id });
});

// 5. Get all orders (admin)
app.get("/api/orders", (req, res) => {
  res.json(orders);
});

// 6. Get single order details
app.get("/api/orders/:id", (req, res) => {
  const order = orders.find(o => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ error: "Order not found" });
  }
  res.json(order);
});

// 7. Place new order
app.post("/api/orders", async (req, res) => {
  const { customer, items, paymentMethod, couponCode, pricingSummary } = req.body;

  if (!customer || !items || !items.length) {
    return res.status(400).json({ error: "Invalid order payload. Missing customer or items." });
  }

  // Generate Unique Order ID
  const orderId = `AS-RCB-${Math.floor(100000 + Math.random() * 900000)}`;

  // Deduct Inventory
  items.forEach((item: CartItemDetails) => {
    const product = products.find(p => p.id === item.productId);
    if (product) {
      const weightOpt = product.weights.find(w => w.weight === item.selectedWeight);
      if (weightOpt) {
        weightOpt.stock = Math.max(0, weightOpt.stock - item.quantity);
      }
    }
  });
  saveProducts();

  // Create Order Record
  const deliveryDays = 4 + Math.floor(Math.random() * 3); // 4 to 6 days
  const estDelivery = new Date();
  estDelivery.setDate(estDelivery.getDate() + deliveryDays);

  const newOrder: Order = {
    id: orderId,
    customer,
    items,
    subtotal: pricingSummary.subtotal,
    gst: pricingSummary.gst,
    shipping: pricingSummary.shipping,
    discount: pricingSummary.discount,
    total: pricingSummary.total,
    paymentMethod,
    paymentStatus: paymentMethod === "UPI" ? "Paid" : "Pending",
    orderStatus: "Pending",
    createdAt: new Date().toISOString(),
    estimatedDelivery: estDelivery.toISOString().split("T")[0],
    couponCode: couponCode || undefined
  };

  orders.push(newOrder);
  saveOrders();

  // Generate customized owner email using Gemini in background or log
  let ownerNotificationHTML = "";
  if (ai) {
    ownerNotificationHTML = await generateGeminiNotificationText(newOrder, "NEW_ORDER");
  } else {
    ownerNotificationHTML = `
      <div style="font-family: sans-serif; padding: 20px; border: 1px solid #c9a0dc; max-width: 600px;">
        <h2>New Order Placed - A.S Chocolate Powder RCB</h2>
        <p><strong>Order ID:</strong> ${newOrder.id}</p>
        <p><strong>Customer Name:</strong> ${customer.name}</p>
        <p><strong>Mobile:</strong> ${customer.mobile}</p>
        <p><strong>Email:</strong> ${customer.email}</p>
        <p><strong>Full Address:</strong> ${customer.address}, ${customer.city}, ${customer.state} - ${customer.pinCode}</p>
        <p><strong>Ordered Items:</strong></p>
        <ul>
          ${items.map((i: CartItemDetails) => `<li>${i.productName} (${i.selectedWeight}) x${i.quantity} - ₹${i.totalPrice}</li>`).join("")}
        </ul>
        <p><strong>Total Bill:</strong> ₹${newOrder.total} (${paymentMethod})</p>
      </div>
    `;
  }

  // Print to console to act as owner notification log
  console.log(`\n============== OWNER EMAIL NOTIFICATION (Hshshdhhe83@gmail.com) ==============`);
  console.log(`SUBJECT: New Order ${orderId} Received!`);
  console.log(`BODY (HTML Generated):\n`, ownerNotificationHTML);
  console.log(`==============================================================================\n`);

  res.status(201).json({
    success: true,
    order: newOrder,
    ownerNotificationHTML
  });
});

// 8. Cancel order
app.post("/api/orders/:id/cancel", async (req, res) => {
  const { id } = req.params;
  const order = orders.find(o => o.id === id);

  if (!order) {
    return res.status(404).json({ error: "Order not found" });
  }

  if (order.orderStatus === "Shipped" || order.orderStatus === "Delivered") {
    return res.status(400).json({ error: "Cannot cancel order once it is shipped or delivered." });
  }

  if (order.orderStatus === "Cancelled") {
    return res.status(400).json({ error: "Order is already cancelled." });
  }

  // Restore inventory
  order.items.forEach((item) => {
    const product = products.find(p => p.id === item.productId);
    if (product) {
      const weightOpt = product.weights.find(w => w.weight === item.selectedWeight);
      if (weightOpt) {
        weightOpt.stock += item.quantity;
      }
    }
  });
  saveProducts();

  order.orderStatus = "Cancelled";
  order.paymentStatus = order.paymentMethod === "UPI" ? "Refunded" : "Cancelled";
  saveOrders();

  // Generate Cancellation notification
  let cancelNotificationHTML = "";
  if (ai) {
    cancelNotificationHTML = await generateGeminiNotificationText(order, "CANCELLED");
  } else {
    cancelNotificationHTML = `
      <div style="font-family: sans-serif; padding: 20px; border: 1px solid #ff4d4d; max-width: 600px;">
        <h2 style="color: #ff4d4d;">Order Cancelled - A.S Chocolate Powder RCB</h2>
        <p><strong>Order ID:</strong> ${order.id}</p>
        <p><strong>Customer Name:</strong> ${order.customer.name}</p>
        <p><strong>Total refunded/cancelled:</strong> ₹${order.total}</p>
      </div>
    `;
  }

  console.log(`\n============== OWNER CANCELLATION NOTIFICATION (Hshshdhhe83@gmail.com) ==============`);
  console.log(`SUBJECT: Order Cancelled - ${order.id}`);
  console.log(`BODY (HTML Generated):\n`, cancelNotificationHTML);
  console.log(`=====================================================================================\n`);

  res.json({
    success: true,
    order,
    cancelNotificationHTML
  });
});

// 9. Change order status (admin)
app.put("/api/orders/:id/status", (req, res) => {
  const { id } = req.params;
  const { status, paymentStatus } = req.body;
  const order = orders.find(o => o.id === id);

  if (!order) {
    return res.status(404).json({ error: "Order not found" });
  }

  if (status) order.orderStatus = status;
  if (paymentStatus) order.paymentStatus = paymentStatus;

  saveOrders();
  res.json(order);
});

// 10. Admin login
app.post("/api/admin/login", (req, res) => {
  const { username, password } = req.body;
  // Simple administrative credential matching Aashish's requested details
  if (username === "aashish" && password === "rcb2026") {
    res.json({ success: true, token: "admin-jwt-mock-token-2026", user: { username: "aashish", role: "admin" } });
  } else {
    res.status(401).json({ error: "Invalid username or password" });
  }
});

// 11. AI Assistant Chat (Gemini 3.5 Flash server-side logic)
app.post("/api/gemini/assist", async (req, res) => {
  const { messages, currentCart } = req.body;

  if (!ai) {
    return res.json({
      reply: "Hello! I am your A.S Chocolate Powder RCB Assistant. It looks like the Gemini API is not configured yet in the Settings secrets. I'll be happy to help as soon as the key is added! How can I assist you today?"
    });
  }

  try {
    const formattedHistory = messages.slice(0, -1).map((m: any) => ({
      role: m.role === "assistant" ? "model" as const : "user" as const,
      parts: [{ text: m.content }]
    }));

    const lastMsg = messages[messages.length - 1].content;

    // Build helper context injection
    const productContext = products.map(p => {
      const weightsStr = p.weights.map(w => `${w.weight} (₹${w.price}, Stock: ${w.stock})`).join(", ");
      return `${p.name}: ${p.description} (Category: ${p.category}, Weights: ${weightsStr})`;
    }).join("\n");

    const systemPrompt = `You are a warm, passionate luxury chocolate barista and smart virtual assistant for "A.S Chocolate Powder RCB", a high-end chocolate store owned by Aashish Sharma.
    Customers can contact customer care at +91 8360780792 or email Aashish at Hshshdhhe83@gmail.com.
    
    Here is our current catalog of premium chocolate powders:
    ${productContext}

    Current items in the user's shopping cart:
    ${JSON.stringify(currentCart || [])}

    Rules:
    1. Be incredibly friendly, passionate about pure cocoa, recipes, milkshakes, and hot chocolates.
    2. Suggest specific products from our catalog that fit their preferences (e.g., recommend "Dark Indulgence" for baking or bold coffee drinkers, and "Royal Saffron & Almond" for rich royal traditional drinks).
    3. Help them with recipe tips using A.S Chocolate Powder!
    4. Speak professionally, keeping responses elegant, concise, and scannable. Limit answers to max 3 short paragraphs or clean bullet points.`;

    const chatSession = ai.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      },
      history: formattedHistory
    });

    const response = await chatSession.sendMessage({ message: lastMsg });
    res.json({ reply: response.text });
  } catch (err) {
    console.error("Gemini assist error:", err);
    res.status(500).json({ error: "Something went wrong while talking to the Chocolate Barista AI." });
  }
});


// ---------------- VITE / STATIC MIDDLWARE ----------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
