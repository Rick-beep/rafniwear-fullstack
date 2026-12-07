require("dotenv").config()
const  { sequelize } = require("sequelize");
const sequelize = new Sequelize(
    process.env.DB_NAME, 
    process.env.DB_USER, 
    process.env.DB_PASS,
    {   dialect: "mysql", host: "localhost"
    });

router.get("/", (req, res) => {
    res.json({status_config_database: "ok"})
})


module.exports = sequelize;