const express = require('express');
const router = express.Router();
const { Admins } = require('../models');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');


//#region GET
router.get('/auth/verify-token', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader && authHeader.split(' ')[1];

        if (!token) {
            return res.json({ success: false });
        }

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const admin = await Admins.findOne({ 
                where: { 
                    uuid: decoded.id,
                    email: decoded.email 
                } 
            });

            if (!admin) {
                return res.json({ success: false });
            }

            return res.json({ success: true, id: admin.uuid, email: admin.email, name: admin.name });
        } catch (error) {
            return res.json({ success: false });
        }
    } catch (error) {
        return res.json({ success: false });
    }
});
//#endregion

//#region POST
router.post('/auth/login', async (req, res) => {
    try {
        const data = req.body;

        const admin = await Admins.findOne({
            where: {
                email: data.email
            }
        });

        if (!admin) {
            return res.json({ success: false, message: 'Email atau password salah.' });
        }

        const isPasswordValid = await bcrypt.compare(data.password, admin.password);

        if (!isPasswordValid) {
            return res.json({ success: false, message: 'Email atau password salah.' });
        }


        const token = jwt.sign({ id: admin.uuid, email: admin.email, name: admin.name, role: 'admin' }, process.env.JWT_SECRET, {
            expiresIn: '2h',
        });

        return res.json({ success: true, message: 'Berhasil login.', token: token });
    } catch (error) {
        return res.json({ success: false, message: 'Gagal login.' });
    }
});

router.post('/auth/create-admin', async (req, res) => {
    const data = req.body;

    try {
        const hashedPassword = await bcrypt.hash(data.password, 10);

        await Admins.create({
            email: data.email,
            name: data.name,
            password: hashedPassword
        });

        return res.json({ success: true, message: 'Berhasil membuat admin.' });
    } catch (error) {
        return res.json({ success: false, message: 'Gagal membuat admin.' });
    }
});
//#endregion




module.exports = router;