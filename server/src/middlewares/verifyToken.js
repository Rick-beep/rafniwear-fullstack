const jwt = require("jsonwebtoken");

module.exports = function verifyToken(req, res, next){
    const header = req.headers.authorization || "";
    const [skema, token] = header.split(" ");

    if (skema !== "Bearer" || !token){
        return res.status(401).json({ message: "Token tidak ditemukan" });
    }

    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        return next();
    } catch (err) {
        if (err.name === "TokenExpiredError"){
            return res.status(401).json({ message: "Token kedaluwarsa" });
        }
        return res.status(401).json({ message: "Token tidak valid" });
    }
};