const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Pengguna = require("../models/pengguna");
const { UniqueConstraintError, ValidationError } = require('sequelize');

const SESSION_COOKIE = "rafniwear.sid";

//Untuk register post
// TODO:
//   1. normalisasi email
//   2. JWT
//   3. 
exports.register_post = async (req, res) => {
    try{
        const { nama_pengguna, email, password} = req.body;
        if(!nama_pengguna || !email || !password){
            return res.status(400).json({message: "Nama, Email dan Password wajib di isi"});
        }

        const existingEmail = await Pengguna.findOne({
            where: { email },
            attributes: ["id_pengguna"]});

        if(existingEmail){
            return res.status(409).json({message: "Email sudah terdaftar"})
        }

        const hashedPass = await bcrypt.hash(password, 10);

        const pengguna = await Pengguna.create({
            nama_pengguna: nama_pengguna.trim(),
            email,
            password: hashedPass,
            role: "user"
        })

        return res.status(201).json({
            message: "user berhasil register",
            pengguna: {
                id_pengguna: pengguna.id_pengguna,
                nama_pengguna: pengguna.nama_pengguna,
                email: pengguna.email,
                role: pengguna.role
            }
        });
    

    } catch(err){
        if(err instanceof UniqueConstraintError){
            return res.status(409).json({message: "email sudah terdaftar"});
        }
        if(err instanceof ValidationError){
            return res.status(400).json({message: err.errors[0]?.message || "data tidak valid"});
        }
        res.status(500).json({message: "gagal register"});
    }
};


//login post, kerangka. belum selesai
exports.login_post = async (req, res) => {
    try{
        const { nama_pengguna, email, password} = req.body;
        const passHashed = await bcrypt.hash(password, 10);
        res.status(201).json({message: "user berhasil login"})
    

    } catch(err){
        res.status(500).json({message: "gagal login"})
    }
};
