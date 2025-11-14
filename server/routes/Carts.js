const express = require('express');
const router = express.Router();
const { Carts, Products } = require('../models');


//#region GET
router.get('/get/by-user-id/:id', async (req, res) => {
    try {
        const id = req.params.id;

        const carts = await Carts.findAll({
            where: {
                user_id: id
            },
            include: [
                {
                    model: Products,
                    as: 'product',
                    attributes: ['name', 'price', 'image']
                }
            ]
        });

        return res.json({ success: true, carts: carts });
    } catch (error) {
        res.json({ success: false, message: 'Gagal mendapatkan keranjang.' });
    }
});
//#endregion

// Helper function
const findCartItem = async (user_id, product_id) => {
    return await Carts.findOne({ where: { user_id, product_id } });
};

const findProduct = async (product_id) => {
    return await Products.findOne({ where: { id: product_id } });
};

//#region POST
router.post('/add-to-cart', async (req, res) => {
    try {
        const { user_id, product_id } = req.body;

        if (!user_id || !product_id) {
            return res.status(400).json({ success: false, message: 'user_id dan product_id harus diisi.' });
        }

        const [existingCart, product] = await Promise.all([
            findCartItem(user_id, product_id),
            findProduct(product_id)
        ]);

        if (!product) {
            return res.status(404).json({ success: false, message: 'Produk tidak ditemukan.' });
        }

        if (existingCart) {
            await Carts.update({
                quantity: existingCart.quantity + 1,
                sub_price: (existingCart.quantity + 1) * product.price
            }, {
                where: { user_id, product_id }
            });

            return res.json({ success: true, message: 'Produk berhasil ditambahkan ke keranjang.' });
        }

        await Carts.create({
            user_id,
            product_id,
            quantity: 1,
            sub_price: product.price
        });

        return res.json({ success: true, message: 'Produk berhasil ditambahkan ke keranjang.' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Gagal menambahkan produk ke keranjang.' });
    }
});

router.post('/remove-from-cart', async (req, res) => {
    try {
        const { user_id, product_id } = req.body;

        if (!user_id || !product_id) {
            return res.status(400).json({ success: false, message: 'user_id dan product_id harus diisi.' });
        }

        const existingCart = await findCartItem(user_id, product_id);

        if (!existingCart) {
            return res.status(404).json({ success: false, message: 'Produk tidak ditemukan di keranjang.' });
        }

        const product = await findProduct(product_id);

        if (!product) {
            return res.status(404).json({ success: false, message: 'Produk tidak ditemukan.' });
        }

        if (existingCart.quantity > 1) {
            await Carts.update({
                quantity: existingCart.quantity - 1,
                sub_price: (existingCart.quantity - 1) * product.price
            }, {
                where: { user_id, product_id }
            });

            return res.json({ success: true, message: 'Produk berhasil dikurangi dari keranjang.' });
        }

        await Carts.destroy({
            where: { user_id, product_id }
        });

        return res.json({ success: true, message: 'Produk berhasil dihapus dari keranjang.' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Gagal menghapus produk dari keranjang.' });
    }
});
//#endregion

//#region DELETE
router.delete('/delete-from-cart', async (req, res) => {
    try {
        const { user_id, product_id } = req.body;

        if (!user_id || !product_id) {
            return res.status(400).json({ success: false, message: 'user_id dan product_id harus diisi.' });
        }

        const deleted = await Carts.destroy({
            where: { user_id, product_id }
        });

        if (!deleted) {
            return res.status(404).json({ success: false, message: 'Produk tidak ditemukan di keranjang.' });
        }

        return res.json({ success: true, message: 'Produk berhasil dihapus dari keranjang.' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Gagal menghapus produk dari keranjang.' });
    }
});
//#endregion


module.exports = router;