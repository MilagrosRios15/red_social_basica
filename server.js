require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();

const authRoutes = require("./routes/auth");
const postsRoutes = require("./routes/posts");

// middleware
app.use(cors({ origin: "*" }));
app.use(express.json());

// TEST
app.get("/", (req, res) => {
  res.json({ ok: true });
});

// ROUTES
app.use("/api/auth", authRoutes);
app.use("/api", postsRoutes);

// START
app.listen(3000, () => {
  console.log("Servidor corriendo en puerto 3000");
});
