const express = require('express');
const router = express.Router();
const { Payments, Orders } = require('../models');

//#region POST
router.post('/create-payment/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const { proof_image } = req.body;

        const order = await Orders.findOne({
            where: {
                uuid: id
            }
        });

        if (!order) {
            return res.json({ success: false, message: 'Pesanan tidak ditemukan.' });
        }

        await Payments.create({
            order_id: id,
            proof_image: proof_image
        });

        return res.json({ success: true, message: 'Pembayaran berhasil dibuat.' });
    } catch (error) {
        res.json({ success: false, message: 'Gagal membuat pembayaran.' });
    }
});

//#endregion

//#region GET
router.get('/get/by-order-id/:id', async (req, res) => {
    try {
        const id = req.params.id;

        const payment = await Payments.findOne({
            where: {
                order_id: id
            }
        });

        if (!payment) {
            return res.json({ success: false, message: 'Pembayaran tidak ditemukan.' });
        }

        return res.json({ success: true, payment: payment });
    } catch (error) {
        res.json({ success: false, message: 'Gagal mendapatkan pembayaran.' });
    }
})

router.get('/get/all', async (req, res) => {
    try {
        const payments = await Payments.findAll({
            include: [
                {
                    model: Orders,
                    as: 'order',
                    attributes: ['total_price', 'recipient_name', 'recipient_phone_number', 'shipping_address', 'createdAt']
                }
            ],
            order: [
                ['createdAt', 'DESC']
            ]
        });
        return res.json({ success: true, payments: payments });
    } catch (error) {
        res.json({ success: false, message: 'Gagal mendapatkan pembayaran.' });
    }
});
//#endregion

//#region PUT/PATCH
router.patch('/update/status/by-id/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const { status, admin_id } = req.body;

        const payment = await Payments.findOne({
            where: {
                uuid: id
            }
        });

        if (!payment) {
            return res.json({ success: false, message: 'Pembayaran tidak ditemukan.' });
        }

        await Payments.update(
            {
                status: status,
                admin_id: admin_id
            },
            {
                where: {
                    uuid: id
                }
            }
        );

        return res.json({ success: true, message: 'Status pembayaran berhasil diperbarui.' });
    } catch (error) {
        res.json({ success: false, message: 'Gagal memperbarui status pembayaran.' });
    }
})
//#endregion

module.exports = router;