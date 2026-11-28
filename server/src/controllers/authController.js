const express = require("express")
const router = express.Router()


router.get("/", (req, res) => {
    res.json({status_authController: "ok"})
})


module.exports = router;