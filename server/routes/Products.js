const express = require('express');
const router = express.Router();
const { Products, Categories } = require('../models');
const { Op } = require('sequelize');

//#region GET
router.get('/get/by-id/:id', async (req, res) => {
    try {
        const id = req.params.id;

        const product = await Products.findOne({
            where: {
                id: id,
                is_available: true
            }
        });

        return res.json({ success: true, product: product });
    } catch (error) {
        res.json({ success: false, message: 'Gagal mendapatkan produk.' });
    }
});

router.get('/get/by-category/:id', async (req, res) => {
    try {
        const categoryID = req.params.id;
        console.log(categoryID);
        const products = await Products.findAll({
            where: {
                category_id: categoryID
            },
            include: [
                {
                    model: Categories,
                    as: 'category',
                    attributes: ['name']
                }
            ],
            order: [
                ['name', 'ASC']
            ]
        });

        return res.json({ success: true, products: products });
    } catch (error) {
        res.json({ success: false, message: 'Gagal mendapatkan produk.' });
    }
});

router.get('/get/by-category-user/:id', async (req, res) => {
    try {
        const categoryID = req.params.id;
        console.log(categoryID);
        const products = await Products.findAll({
            where: {
                category_id: categoryID,
                is_available: true
            },
            include: [
                {
                    model: Categories,
                    as: 'category',
                    attributes: ['name']
                }
            ],
            order: [
                ['name', 'ASC']
            ]
        });

        return res.json({ success: true, products: products });
    } catch (error) {
        res.json({ success: false, message: 'Gagal mendapatkan produk.' });
    }
});

router.get('/get/all', async (req, res) => {
    try {
        const products = await Products.findAll();
        return res.json({ success: true, products: products });
    } catch (error) {
        res.json({ success: false, message: 'Gagal mendapatkan produk.' });
    }
})

router.get('/get/by-name/:name', async (req, res) => {
    try {
        const name = req.params.name;
        const products = await Products.findAll({
            where: {
                name: {
                    [Op.like]: `%${name}%`
                }
            }
        });

        return res.json({ success: true, products: products });
    } catch (error) {
        res.json({ success: false, message: 'Gagal mendapatkan produk.' });
    }
});

router.get('/get/by-name-in-category/:name/:categoryID', async (req, res) => {
    try {
        const name = req.params.name;
        const categoryID = req.params.categoryID;
        const products = await Products.findAll({
            where: {
                name: {
                    [Op.like]: `%${name}%`
                },
                category_id: categoryID
            }
        });

        return res.json({ success: true, products: products });
    } catch (error) {
        res.json({ success: false, message: 'Gagal mendapatkan produk.' });
    }
});

router.get('/get/total-products', async (req, res) => {
    try {
        const totalProducts = await Products.count();
        return res.json({ success: true, totalProducts: totalProducts });
    } catch (error) {
        res.json({ success: false, message: 'Gagal mendapatkan produk.' });
    }
});
//#endregion


//#region POST
router.post('/create-product', async (req, res) => {
    try {
        const newData = req.body;

        const existingProduct = await Products.findOne({
            where: {
                name: newData.name
            }
        });

        if (existingProduct) {
            return res.json({ success: false, message: 'Produk sudah ada.' });
        }

        await Products.create({
            name: newData.name,
            category_id: newData.category_id,
            description: newData.description,
            specification: newData.specification,
            image: newData.image,
            price: newData.price,
            is_available: newData.is_available,
        });

        res.json({ success: true, message: 'Produk berhasil dibuat.' });
    } catch (error) {
        res.json({ success: false, message: 'Gagal membuat produk.' });
    }
});

//#endregion

//#region PATCH/PUT
router.patch('/update-product/by-id/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const newData = req.body;

        const [rowsUpdated] = await Products.update(newData, {
            where: {
                id: id
            }
        });

        if (rowsUpdated === 0) {
            return res.json({ success: false, message: 'Produk tidak ditemukan.' });
        }

        return res.json({ success: true, message: 'Produk berhasil diperbarui.' });
    } catch (error) {
        res.json({ success: false, message: 'Gagal memperbarui produk.' });
    }
});
//#endregion

//#region DELETE
router.delete('/delete-product/by-id/:id', async (req, res) => {
    try {
        const id = req.params.id;
        let imageName = '';

        const product = await Products.findOne({
            where: {
                id: id
            }
        });

        if (product) {
            imageName = product.image;
        }


        const deleted = await Products.destroy({
            where: {
                id: id
            }
        });

        if (!deleted) {
            return res.json({ success: false, message: 'Produk tidak ditemukan.' });
        }

        return res.json({ success: true, message: 'Produk berhasil dihapus.', imageName: imageName });
    } catch (error) {
        res.json({ success: false, message: 'Gagal menghapus produk.' });
    }
});

//#endregion


module.exports = router;