const express = require('express');
const router = express.Router();
const { Categories } = require('../models');


//#region GET
router.get('/get/all', async (req, res) => {
    try {
        const categories = await Categories.findAll();

        return res.json({ success: true, categories: categories });
    } catch (error) {
        res.json({ success: false, message: 'Gagal mendapatkan kategori.' });
    }
});
//#endregion

//#region POST
router.post('/create-category', async (req, res) => {
    try {
        const data = req.body;

        const existingCategory = await Categories.findOne({
            where: {
                name: data.name
            }
        });

        if (existingCategory)
        {
            return res.json({ success: false, message: 'Kategori sudah ada.' });
        }

        await Categories.create({
            name: data.name
        });

        res.json({ success: true, message: 'Kategori berhasil dibuat.' });
    } catch (error) {
        res.json({ success: false, message: 'Gagal membuat kategori.' });
    }
});

//#endregion


module.exports = router;