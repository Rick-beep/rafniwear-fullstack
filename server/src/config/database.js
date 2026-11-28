const express = require("express")
const router = express.Router()


router.get("/", (req, res) => {
    res.json({status_config_database: "ok"})
})


module.exports = router;