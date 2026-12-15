const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Pengguna = require("../models/pengguna");
const { UniqueConstraintError, ValidationError } = require('sequelize');

const SESSION_COOKIE = "rafniwear.sid";

//normalisasi email
function normalizeEmail(rawEmail){
    if(!rawEmail || typeof rawEmail !== "string") return "";

    const trimmed = rawEmail.trim().normalize("NFC")
    const lowered = trimmed.toLowerCase()
    return lowered;
}

//check ketahanan password
function checkKetahananPassword(password){
    //false = gagal
    //true = berhasil
    if(password.length < 6){
        return false
    }
    if (!/[a-z]/.test(password)){
        return false
    }

    if (!/[A-Z]/.test(password)){
        return false
    }

    if (!/[0-9]/.test(password)){
        return false
    }

    if (!/[^a-zA-Z0-9]/.test(password)){
        return false
    }
    
    return true
}
//check jika kredentials berupa string
function validasiKridentialsRegister(nama_pengguna, email, password){
    //false = gagal (tidak berupa string)
    //true = berhasil (berupa string)
    
    if (typeof nama_pengguna !== "string" || typeof email !== "string"  || typeof password !== "string"){
        return "Nama, email dan password harus bersifat string"
    };

    const namaBersih = nama_pengguna.trim()
    const emailBersih = email.trim()

    if(!emailBersih) return "Email tidak boleh kosong"
    if(!namaBersih) return "Nama tidak boleh kosong"
    if(emailBersih.length > 254) return "Email terlalu panjang, maks 254 karakter";
    if(!(emailBersih.includes("@"))) return "Format email tidak valid";
    if(!(emailBersih.includes("."))) return "Format email tidak valid";

    return null
}

function validasiKridentialsLogin(email, password){
    if (typeof email !== "string"  || typeof password !== "string"){
        return "Email dan password harus bersifat string"
    };
    const emailBersih = email.trim()

    if(!emailBersih) return "Email tidak boleh kosong"
    if(emailBersih.length > 254) return "Email terlalu panjang, maks 254 karakter";
    if(!(emailBersih.includes("@"))) return "Format email tidak valid";
    if(!(emailBersih.includes("."))) return "Format email tidak valid";
    return null
}

async function mencariPenggunaMenggunakanEmail(targetEmail){
    const pengguna = await Pengguna.findOne({
        where: {email: targetEmail}
    })
    if(pengguna){
        console.log("dapat")
    }
    return pengguna
}

async function bandingkanPassword(password, hashedPass) {
    const isMatch = await bcrypt.compare(password, hashedPass);
    return isMatch
}

function buatToken(pengguna){
    return jwt.sign(
        {
            id_pengguna: pengguna.id_pengguna, 
            email: pengguna.email, 
            role: pengguna.role
        }, 
        process.env.JWT_SECRET, 
        {expiresIn: process.env.JWT_EXPIRES || "1h"}
    )
};

function dataPenggunaTanpaPassword(pengguna){
    const {id_pengguna, nama_pengguna, email, role} = pengguna;

    const hasil = ({
        id_pengguna: id_pengguna,
        nama_pengguna: nama_pengguna,
        email: email,
        role: role
    });

    return hasil
}

// buat session baru
function generateSession(req){
    return new Promise((resolve, reject) => {
        req.session.regenerate((err) => (err ? reject(err) : resolve()));
    });
}

module.exports.register_post = async (req, res) => {
    try{
        const { nama_pengguna, email, password} = req.body || {};
        
        if (!nama_pengguna || !email || !password){
            return res.status(400).json({message: "Nama, Email dan Password wajib di isi"})
        }
        const hasilValidasiKridentials = validasiKridentialsRegister(
            nama_pengguna, email, password);
        
        if (hasilValidasiKridentials) {
            return res.status(400).json({
                message: hasilValidasiKridentials}
            )}
            
        //normalisasi email
        const processedEmail = normalizeEmail(email);
        const processedNama_pengguna = nama_pengguna.trim();

        if(processedNama_pengguna.length > 100){
            return res.status(400).json({message: "Nama melebihi batas (100 karakter)"})
        }
        //check jika password aman
        if(!checkKetahananPassword(password)){
            return res.status(400).json({message: "Password kurang aman"})
        }
        
        if (Buffer.byteLength(password, "utf8") > 72){
            return res.status(400).json({message: "Ukuran byte password melebihi batas"})
        }
        //check jika ada email yng sudah terdaftar
        const existingEmail = await Pengguna.findOne({
            where: { email: processedEmail },
            attributes: ["id_pengguna"]})

        if(existingEmail){
            return res.status(409).json({message: "Email sudah terdaftar"})
        }

        const hashedPass = await bcrypt.hash(password, 10);
        const pengguna = await Pengguna.create({
            nama_pengguna: processedNama_pengguna,
            email: processedEmail,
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

        console.error("register post error:", err)
        return res.status(500).json({message: "gagal register"});
    }
};

module.exports.login_post = async (req, res) => {
    try{
        const {email, password} = req.body || {};
        if (!email || !password){
            return res.status(400).json({message: "Email dan Password wajib di isi"})
        }
        const hasilValidasiKridentials = validasiKridentialsLogin( email, password);

        if(hasilValidasiKridentials){
            return res.status(400).json({message: hasilValidasiKridentials})
        }

        const emailBersih = normalizeEmail(email); 
        const hasilPencarianPengguna = await mencariPenggunaMenggunakanEmail(emailBersih);

        if(!hasilPencarianPengguna){
            return res.status(401).json({message: "Password atau email salah"})
        }

        const hasilBandingkanPassword = await bandingkanPassword(password, hasilPencarianPengguna.password)

        if(!hasilBandingkanPassword){
            return res.status(401).json({message: "Password atau email salah"})
        }

        await generateSession(req);
        req.session.userId = hasilPencarianPengguna.id_pengguna;
        

        return res.status(200).json({
            message: "user berhasil login",
            token: buatToken(hasilPencarianPengguna),
            pengguna: dataPenggunaTanpaPassword(hasilPencarianPengguna)

        })

    } catch(err){
        console.error("login post error:", err)
        return res.status(500).json({message: "gagal login"})
    }
};


module.exports.me = async (req, res) => {
    try {
        const pengguna = await Pengguna.findByPk(req.user.id_pengguna, {
            attributes: { exclude: ["password"] }
        });
        if (!pengguna) {
            return res.status(404).json({ message: "Pengguna tidak ditemukan" });
        }
        return res.status(200).json({ pengguna });
    } catch (err) {
        console.error("me error:", err);
        return res.status(500).json({ message: "gagal mengambil data pengguna" });
    }
};

module.exports.refresh = async (req, res) => {
    try {
        const userId = req.session && req.session.userId;
        if (!userId) {
            return res.status(401).json({ message: "Sesi tidak ditemukan, silakan login" });
        }

        const pengguna = await Pengguna.findByPk(userId, {
            attributes: { exclude: ["password"] }
        });
        if (!pengguna) {
            return res.status(401).json({ message: "Sesi tidak valid, silakan login" });
        }

        return res.status(200).json({ token: buatToken(pengguna) });
    } catch (err) {
        console.error("refresh error:", err);
        return res.status(500).json({ message: "gagal memperbarui token" });
    }
};



module.exports.logout = (req, res) => {
    if (!req.session) {
        return res.status(200).json({ message: "logout berhasil" });
    }
    req.session.destroy((err) => {
        if (err) {
            console.error("logout error:", err);
            return res.status(500).json({ message: "gagal logout" });
        }
        res.clearCookie(SESSION_COOKIE, { path: "/" });
        return res.status(200).json({ message: "logout berhasil" });
    });
};
// TODO:
//   2. me, refreash >> (auth)
