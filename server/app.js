require("dotenv").config();
const cors = require("cors");

const path = require("path");
const express = require("express");
const app = express();

const session = require("express-session");

const authRoutes = require("./src/routers/authRoutes")

if (!process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET belum diisi di .env");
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

app.use("/api/auth", authRoutes)

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`API jalan di localhost:${PORT}`);
});

app.use((req, res) => {
  res.status(404).json({message: "Endpoint tra di temukan"})
})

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
