const express = require('express');
const router = express.Router();
const { Orders, Carts, Order_Items, Products, Payments, Admins } = require('../models');
const { Op } = require('sequelize');


async function GenerateNewOrderID() {
    const prefix = 'ORD-';
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const idLength = 6;

    let isDuplicate = true;
    let generatedID = '';

    while (isDuplicate) {
        // Generate random 6-character string
        let randomPart = '';
        for (let i = 0; i < idLength; i++) {
            const randomIndex = Math.floor(Math.random() * characters.length);
            randomPart += characters[randomIndex];
        }

        generatedID = prefix + randomPart;

        // Cek apakah ID sudah ada di database
        const existingOrder = await Orders.findOne({
            where: {
                uuid: generatedID
            }
        });

        if (!existingOrder) {
            isDuplicate = false;
        }
    }

    return generatedID;
}


//#region POST
router.post('/create-order', async (req, res) => {
    try {
        const newData = req.body;

        const carts = await Carts.findAll({
            where: {
                user_id: newData.user_id
            }
        })

        if (carts.length === 0) {
            return res.json({ success: false, message: 'Keranjang kosong.' });
        }
        
        const generatedID = await GenerateNewOrderID();
        console.log("A");
        

        const order = await Orders.create({
            uuid: generatedID,
            user_id: newData.user_id,
            total_price: newData.total_price,
            recipient_name: newData.recipient_name,
            recipient_phone_number: newData.recipient_phone_number,
            shipping_address: newData.shipping_address,
            notes: newData.notes,
            order_status: newData.order_status
        });

        

        if (order) {
            await Promise.all(carts.map(async (cart) => {
                await Order_Items.create({
                    order_id: order.uuid,
                    product_id: cart.product_id,
                    quantity: cart.quantity,
                    sub_price: cart.sub_price
                });

                await Carts.destroy({
                    where: {
                        user_id: newData.user_id,
                        product_id: cart.product_id
                    }
                });
            }));

            return res.json({ success: true, message: 'Pesanan berhasil dibuat. Harap menunggu konfirmasi dari admin.' });
        }

        return res.json({ success: false, message: 'Gagal membuat pesanan.' });
    } catch (error) {
        return res.json({ success: false, message: 'Gagal membuat pesanan.' });
    }
});
router.post('/get/done/by-date', async (req, res) => {
    const { start_date, end_date } = req.body;

    if (!start_date || !end_date) {
        return res.status(400).json({
            success: false,
            message: 'Tanggal mulai dan tanggal akhir harus diisi.'
        });
    }

    console.log(start_date, end_date);

    // Parsing tanggal string ke objek Date
    const startDateObj = new Date(`${start_date}T00:00:00`);
    const endDateObj = new Date(`${end_date}T23:59:59`);

    try {
        const orders = await Orders.findAll({
            where: {
                order_status: 'Selesai',
                updatedAt: {
                    [Op.between]: [startDateObj, endDateObj]
                }
            },
            include: [
                {
                    model: Order_Items,
                    as: 'order_items',
                    attributes: ['product_id', 'quantity', 'sub_price'],
                    include: [
                        {
                            model: Products,
                            as: 'product',
                            attributes: ['name', 'price', 'image']
                        }
                    ]
                }, {
                    model: Payments,
                    as: 'payment',
                    attributes: ['admin_id', 'proof_image'],
                    include: [
                        {
                            model: Admins,
                            as: 'admin',
                            attributes: ['name']
                        }
                    ]
                }
            ],
            order: [['updatedAt', 'DESC']]
        });

        return res.json({ success: true, orders: orders });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Gagal mengambil data pesanan selesai.'
        });
    }
});
router.post('/get/rejected/by-date', async (req, res) => {
    const { start_date, end_date } = req.body;

    if (!start_date || !end_date) {
        return res.status(400).json({
            success: false,
            message: 'Tanggal mulai dan tanggal akhir harus diisi.'
        });
    }

    console.log(start_date, end_date);

    // Parsing tanggal string ke objek Date
    const startDateObj = new Date(`${start_date}T00:00:00`);
    const endDateObj = new Date(`${end_date}T23:59:59`);

    try {
        const orders = await Orders.findAll({
            where: {
                order_status: 'Ditolak',
                updatedAt: {
                    [Op.between]: [startDateObj, endDateObj]
                }
            },
            include: [
                {
                    model: Order_Items,
                    as: 'order_items',
                    attributes: ['product_id', 'quantity', 'sub_price'],
                    include: [
                        {
                            model: Products,
                            as: 'product',
                            attributes: ['name', 'price', 'image']
                        }
                    ]
                }, {
                    model: Payments,
                    as: 'payment',
                    attributes: ['admin_id', 'proof_image'],
                    include: [
                        {
                            model: Admins,
                            as: 'admin',
                            attributes: ['name']
                        }
                    ]
                }
            ],
            order: [['updatedAt', 'DESC']]
        });

        return res.json({ success: true, orders: orders });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Gagal mengambil data pesanan selesai.'
        });
    }
})
//#endregion

//#region GET
router.get('/get/by-user-id/:id', async (req, res) => {
    try {
        const id = req.params.id;

        const orders = await Orders.findAll({
            where: {
                user_id: id
            },
            include: [
                {
                    model: Order_Items,
                    as: 'order_items',
                    attributes: ['product_id', 'quantity', 'sub_price'],
                    include: [
                        {
                            model: Products,
                            as: 'product',
                            attributes: ['name', 'price', 'image']
                        }
                    ]
                }
            ],
            order: [
                ['updatedAt', 'DESC']
            ]
        });

        return res.json({ success: true, orders: orders });
    } catch (error) {
        res.json({ success: false, message: 'Gagal mendapatkan pesanan.' });
    }
});
router.get('/get/all', async (req, res) => {
    try {
        const orders = await Orders.findAll({
            where: {
                order_status: {
                    [Op.notIn]: ['Ditolak', 'Selesai']
                }
            },
            include: [
                {
                    model: Order_Items,
                    as: 'order_items',
                    attributes: ['product_id', 'quantity', 'sub_price'],
                    include: [
                        {
                            model: Products,
                            as: 'product',
                            attributes: ['name', 'price', 'image']
                        }
                    ]
                },
                {
                    model: Payments,
                    as: 'payment',
                    attributes: ['proof_image'],
                }
            ],
            order: [
                ['updatedAt', 'DESC']
            ]
        });

        return res.json({ success: true, orders: orders });
    } catch (error) {
        return res.json({ success: false, message: 'Gagal mendapatkan pesanan.' });
    }
});
router.get('/get/transaction', async (req, res) => {
    try {
        const orders = await Orders.findAll({
            where: {
                order_status: {
                    [Op.in]: ['Ditolak', 'Selesai']
                }
            },
            include: [
                {
                    model: Order_Items,
                    as: 'order_items',
                    attributes: ['product_id', 'quantity', 'sub_price'],
                    include: [
                        {
                            model: Products,
                            as: 'product',
                            attributes: ['name', 'price', 'image']
                        }
                    ]
                }
            ],
            order: [['updatedAt', 'DESC']]
        });

        return res.json({ success: true, orders });
    } catch (error) {
        console.error(error); // optional, for debugging
        return res.json({ success: false, message: 'Gagal mendapatkan transaksi.' });
    }
});

router.get('/get/info', async (req, res) => {
    try {
        const totalOrders = await Orders.count({
            where: {
                order_status: {
                    [Op.notIn]: ['Ditolak', 'Selesai']
                }
            }
        });

        const doneOrders = await Orders.count({
            where: {
                order_status: 'Selesai'
            }
        });

        const shippingOrders = await Orders.count({
            where: {
                order_status: 'Dikirim'
            }
        });

        return res.json({ success: true, totalOrders: totalOrders, doneOrders: doneOrders, shippingOrders: shippingOrders });
    } catch (error) {
        return res.json({ success: false, message: 'Gagal mendapatkan informasi pesanan.' });
    }
})
//#endregion

//#region PUT/PATCH
router.patch('/update/order-status/by-id/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const order_status = req.body.order_status;
        let rejected_reason = req.body.rejected_reason;
        const admin_id = req.body.admin_id;

        const order = await Orders.findOne({
            where: {
                uuid: id
            }
        });

        if (!order) {
            return res.json({ success: false, message: 'Pesanan tidak ditemukan.' });
        }

        if (order.order_status === order_status)
        {
            return res.json({ success: false, message: 'Status pesanan tidak berubah.' });
        }

        if (order_status !== 'Ditolak')
        {
            rejected_reason = null;
        }

        if (order.order_status === 'Menunggu Pembayaran')
        {
            const payment = await Payments.findOne({
                where: {
                    order_id: id
                }
            });
            
            if (payment) {
                if (order_status === 'Ditolak') {
                    await Payments.update({
                        status: false, 
                        admin_id
                    }, {
                        where: {
                            order_id: id,    
                        }
                    });
                }
                else {
                    await Payments.update({
                        status: true,
                        admin_id
                    }, {
                        where: {
                            order_id: id,
                        }
                    });
                }
            }
        }


        await Orders.update({
            order_status,
            rejected_reason
        }, {
            where: {
                uuid: id
            }
        });

        return res.json({ success: true, message: 'Status pesanan berhasil diperbarui.' });
    } catch (error) {
        res.json({ success: false, message: 'Gagal memperbarui status pesanan.' });
    }
})
//#endregion


module.exports = router;