const { Router } = require("express");
const router = Router();
const authController = require("../controllers/authController");
const verifyToken = require("../middlewares/verifyToken");

router.post("/register", authController.register_post);
router.post("/login",    authController.login_post);
router.get("/me",        verifyToken, authController.me);
router.post("/refresh",  authController.refresh);   // tanpa verifyToken
router.post("/logout",   authController.logout);    // tanpa verifyToken

module.exports = router;