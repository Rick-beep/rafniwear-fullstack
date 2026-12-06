const sequelize = require("../config/database");
const { DataTypes } = require("sequelize");

const Pengguna = sequelize.define("Pengguna", {
    id_pengguna: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true
    },
    nama_pengguna: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    email: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true
    },
    password: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    no_hp: {
        type: DataTypes.STRING(20)
    },
    alamat: {
        type: DataTypes.TEXT
    },
    role: {
        type: DataTypes.ENUM("user", "admin"),
        allowNull: false,
        defaultValue: "user"
    }

}, {
    tableName: "pengguna",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at"
})

module.exports = Pengguna;
