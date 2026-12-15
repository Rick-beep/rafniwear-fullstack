const { Router } = require("express");
const router = Router();
const authController = require("../controllers/authController");
const verifyToken = require("../middlewares/verifyToken")

router.get("/", (req, res) => {
    res.json({status_authRoutes: "ok"})
})

router.post("/register", authController.register_post)
router.post("/login", authController.login_post)

module.exports = router;