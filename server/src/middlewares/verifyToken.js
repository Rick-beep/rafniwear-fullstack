const express = require("express")
const router = express.Router()


router.get("/", (req, res) => {
    res.json({status_verifyToken: "ok"})
})


module.exports = router;