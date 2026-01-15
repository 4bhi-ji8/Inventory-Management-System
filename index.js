const express = require("express");
const app = express();
app.use(express.json());
const PORT = 3000;
const mongoose = require("mongoose");

// connect to MongoDB
mongoose
  .connect("mongodb://127.0.0.1:27017/inventoryDB")
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log("MongoDB Error:", err));

// schema and model
const itemSchema = new mongoose.Schema({
  name: String,
  quantity: Number,
  price: Number,
});

const item = mongoose.model("item", itemSchema);

// middleware
app.use((req, res, next) => {
  console.log("request method:", req.method);
  console.log("request url:", req.url);
  next();
});

// home route
app.get("/", (req, res) => {
  res.send("inventory API is running");
});

// health check route
app.get("/health", (req, res) => {
  res.json({ status: "server is healthy and running " });
});

// POST / items
app.post("/items", (req, res) => {
  const { name, quantity, price } = req.body;

  const newItem = new item({
    name: name,
    quantity: quantity,
    price: price,
  });

  newItem
    .save()
    .then((savedItem) => {
      res.status(201).json(savedItem);
    })

    .catch((error) => {
      res.status(500).json({ error: "failed to create item" });
    });
});

// GET / items
app.get("/items", (req, res) => {
  item
    .find()
    .then((items) => {
      res.json(items);
    })
    .catch((error) => {
      res.status(500).json({ error: "failed to fetch items" });
    });
});

// 404 middleware (if no route matches)
app.use((req, res) => {
  res.status(404).json({ error: "route not found" });
});

// start the server
app.listen(PORT, () => {
  console.log("server is running on port `${PORT}`");
});
