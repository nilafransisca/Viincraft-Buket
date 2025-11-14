const express = require('express');
const router = express.Router();
const { Order_Items, Products, Orders, Categories } = require('../models');
const { fn, col, literal } = require('sequelize');

// ✅ GET Top Products (hanya yang statusnya "Selesai")
router.get('/get/top-products', async (req, res) => {
    try {
        const topProducts = await Order_Items.findAll({
            attributes: [
                'product_id',
                [fn('SUM', col('quantity')), 'total_quantity']
            ],
            include: [
                {
                    model: Products,
                    as: 'product',
                    attributes: ['name', 'price', 'image', 'category_id'],
                    include: [
                        {
                            model: Categories,
                            as: 'category',
                            attributes: ['name']
                        }
                    ]
                },
                {
                    model: Orders,
                    as: 'order',
                    attributes: [], // tidak perlu ambil field Orders
                    where: {
                        order_status: 'Selesai'
                    }
                }
            ],
            group: ['product_id', 'product.id'],
            order: [[literal('total_quantity'), 'DESC']],
            limit: 5
        });

        res.json({ success: true, data: topProducts });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: 'Gagal mengambil data top product.' });
    }
});

module.exports = router;
