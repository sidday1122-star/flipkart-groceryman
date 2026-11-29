const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());

const products = [
  { id: 1, name: "Wireless Earbuds", price: 1499 },
  { id: 2, name: "Running Shoes", price: 2499 },
  { id: 3, name: "Smart Watch", price: 3999 }
];

let cart = [];
let orders = [];

app.get("/health", (req, res) => res.json({ status: "ok" }));
app.get("/api/products", (req, res) => res.json(products));
app.get("/api/cart", (req, res) => res.json(cart));

app.post("/api/cart", (req, res) => {
  const item = products.find((p) => p.id === req.body.productId);
  if (!item) return res.status(404).json({ error: "Product not found" });
  cart.push(item);
  res.status(201).json({ message: "Added to cart", cart });
});

app.post("/api/orders", (req, res) => {
  if (cart.length === 0) return res.status(400).json({ error: "Cart is empty" });
  const total = cart.reduce((sum, item) => sum + item.price, 0);
  const order = { id: orders.length + 1, items: [...cart], total };
  orders.push(order);
  cart = [];
  res.status(201).json({ message: "Order placed", order });
});

app.listen(5000, () => console.log("Backend running on port 5000"));
