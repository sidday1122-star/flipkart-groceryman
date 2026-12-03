const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("Error: MONGODB_URI environment variable is not set.");
  process.exit(1);
}

app.use(cors());
app.use(express.json());

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: { type: String, default: "Electronics" },
    price: { type: Number, required: true },
    mrp: { type: Number },
    image: { type: String, default: "" },
    icon: { type: String, default: "📦" },
    rating: { type: String, default: "4.5" },
    reviews: { type: String, default: "120" }
  },
  { timestamps: true }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true },
    customerName: { type: String, default: "Guest Customer" },
    customerContact: { type: String, default: "N/A" },
    address: { type: String, default: "India" },
    paymentMethod: { type: String, default: "Demo Payment" },
    items: { type: Array, required: true },
    total: { type: Number, required: true },
    gst: { type: Number, default: 0 }
  },
  { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);
const Order = mongoose.model("Order", orderSchema);

async function seedProductsIfEmpty() {
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany([
      {
        name: "Wireless Earbuds",
        category: "Electronics",
        price: 1499,
        mrp: 2499,
        image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=600&q=80",
        icon: "🎧",
        rating: "4.4",
        reviews: "12,450"
      },
      {
        name: "Running Shoes",
        category: "Footwear",
        price: 2499,
        mrp: 3999,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80",
        icon: "👟",
        rating: "4.3",
        reviews: "8,910"
      },
      {
        name: "Smart Watch",
        category: "Wearables",
        price: 3999,
        mrp: 5999,
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80",
        icon: "⌚",
        rating: "4.5",
        reviews: "19,320"
      },
      {
        name: "Organic Almonds (500g)",
        category: "Grocery",
        price: 449,
        mrp: 650,
        image: "https://images.unsplash.com/photo-1508747703725-719777637510?auto=format&fit=crop&w=600&q=80",
        icon: "🥜",
        rating: "4.6",
        reviews: "5,410"
      }
    ]);
    console.log("Seeded initial products into MongoDB");
  }
}

app.get("/health", (req, res) => {
  const dbState = mongoose.connection.readyState === 1 ? "connected" : "disconnected";
  res.json({ status: "ok", mongodb: dbState });
});

app.get("/api/products", async (req, res) => {
  try {
    const items = await Product.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

app.post("/api/products", async (req, res) => {
  try {
    const { name, category, price, mrp, image, icon, rating, reviews } = req.body;
    if (!name || !price) {
      return res.status(400).json({ error: "Name and price are required" });
    }
    const created = await Product.create({
      name,
      category: category || "Electronics",
      price: Number(price),
      mrp: Number(mrp) || Math.round(Number(price) * 1.25),
      image: image || "",
      icon: icon || "📦",
      rating: rating || "4.5",
      reviews: reviews || "120"
    });
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: "Failed to create product" });
  }
});

app.delete("/api/products/:id", async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "Product deleted" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete product" });
  }
});

app.get("/api/orders", async (req, res) => {
  try {
    const list = await Order.find().sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

app.post("/api/orders", async (req, res) => {
  try {
    const { orderId, customerName, customerContact, address, paymentMethod, items, total, gst } = req.body;
    if (!items || items.length === 0) {
      return res.status(400).json({ error: "Cart items required" });
    }
    const saved = await Order.create({
      orderId: orderId || "KP" + Math.floor(100000 + Math.random() * 900000),
      customerName: customerName || "Guest Customer",
      customerContact: customerContact || "N/A",
      address: address || "India",
      paymentMethod: paymentMethod || "Demo Payment",
      items,
      total: Number(total) || 0,
      gst: Number(gst) || 0
    });
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ error: "Failed to place order" });
  }
});

mongoose
  .connect(MONGODB_URI)
  .then(async () => {
    console.log("Connected to MongoDB");
    await seedProductsIfEmpty();
    app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });