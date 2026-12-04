require("dotenv").config();

const express = require("express");
const session = require("express-session");
const cors = require("cors");

const database = require("./src/config/database")
const authControllers = require("./src/controllers/authController")
const verifyToken = require("./src/middlewares/verifyToken")
const authRoutes = require("./src/routers/authRoutes")

const pengguna = require("./src/models/pengguna")
const admin = require("./src/models/admin")

const path = require("path");

const app = express();

if (!process.env.SESSION_SECRET) {
  throw new Error("ESSION_SECRET belum diisi di .env");
}

app.use(session({
  name: "rafnwear.sid",
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    maxAge: 604800000,
  },
}));

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));

app.use(express.json());

app.use("/uploads", express.static(path.join(__dirname, "uploads")));


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`API jalan di localhost:${PORT}`);
});

app.use("/pengguna", pengguna)
app.use("/admin", admin)

app.use("/database", database)
app.use("/authControllers", authControllers)
app.use("/verifyToken", verifyToken)
app.use("/authRoutes", authRoutes)

// app.get("/", (req, res) => {
//     res.sendFile("index.html", {
//         root: path.join(__dirname, "..", "client", "src")})
// });

// app.get("/about", (req, res) => {
//     res.sendFile("about.html", {
//         root: path.join(__dirname, "..", "client", "src", "pages")})
// });

// app.get("/user", (req, res) => {
//     res.sendFile("users.html", {
//         root: path.join(__dirname, "..", "client", "src", "pages")})
// });
