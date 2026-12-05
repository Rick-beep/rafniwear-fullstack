const express = require("express");
const router = express.Router();

router.use(express.json());

let produks = [
    {id: 1, nama_produk: "baju0", harga: 51000},
    {id: 2, nama_produk: "baju1", harga: 52000},
    {id: 3, nama_produk: "baju2", harga: 53000},
    {id: 4, nama_produk: "baju3", harga: 54000}
];

// cari semua produk
router.get("/api/produk", (req, res) => {
    res.json(produks)
});

// cari 1 produk
router.get("/api/produk/:id", (req, res) => {
    const id = Number(req.params.id);
    const produk = produks.find((p) => p.id === id);

    if(!produk) {
        res.status(404).json({messagge: "produk tidak di temukan"})
    } else{
        res.json(produk)
    }
});

// buat produk
router.post("/api/produk", (req, res) => {
    const { nama_produk, harga } = req.body;

    if (!nama_produk || !harga) {
        return res.status(404).json({messagge: "Masukan semua kolom data"})
    }

    const produk = {
        id: produks.length + 1,
        nama_produk,
        harga,
    }

    produks.push(produk);
    res.status(201).json(produk)
});

// update produk
router.put("/api/produk/:id", (req, res) => {
    const id = Number(req.params.id);
    const index = produks.findIndex((p) => p.id === id);
    
    if (index === -1) {
        res.status(404).json({messagge: "Produk tidak di temukan"})
    }

    produks[index] = {
        ...produks[index],
        ...req.body,
        id,
    };

    res.json(produks[index]);
});


// hapus produk
router.delete("/api/produk/:id", (req, res) => {
    const id = Number(req.params.id);
    const index = produks.findIndex((p) => p.id === id);

    if(index === -1) {
        res.status(404).json({messagge: "Produk yang mau di hapus tidak di temukan"})
    }

    const dihapus = produks.splice(index, 1) [0];

    res.json({
        messagge: "Produk telah dihapus",
        produk: dihapus,
    })
})
module.exports = router;