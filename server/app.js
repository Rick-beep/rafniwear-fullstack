require("dotenv").config();

const path = require("path");
const express = require("express");
const cors = require("cors");
const session = require("express-session");
const authRoutes = require("./src/routers/authRoutes");

["JWT_SECRET", "JWT_EXPIRES", "SESSION_SECRET"].forEach((key) => {
    if (!process.env[key]) {
        throw new Error(`Environment variable ${key} belum diisi`);
    }
});

const app = express();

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

app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({ message: "Body JSON tidak valid" });
    }
    console.error(err);
    res.status(500).json({ message: "terjadi kesalahan pada server" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`API jalan di localhost:${PORT}`);
});
