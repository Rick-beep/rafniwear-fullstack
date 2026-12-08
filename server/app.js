require("dotenv").config();
const path = require("path");
const express = require("express");
const app = express();
const cors = require("cors");
const session = require("express-session");
const authRoutes = require("./src/routers/authRoutes")

if (!process.env.SESSION_SECRET || !process.env.JWT_SECRET) {
  throw new Error("SESSION_SECRET atau JWT_SECRET belum diisi di .env");
}
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));

app.use(express.json());

app.use(session({
  name: "rafniwear.sid",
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

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.use("/api/auth", authRoutes)

app.use((req, res) => {
  res.status(404).json({message: "Endpoint tra di temukan"})
})

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`API jalan di localhost:${PORT}`);
});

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
