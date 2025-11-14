const express = require('express');
const router = express.Router();
const { Users } = require('../models');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const jwt = require('jsonwebtoken');
const clientURL = process.env.CLIENT_URL;

//#region GET
router.get('/verify/token', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader && authHeader.split(' ')[1];

        if (!token) {
            return res.json({ success: false });
        }

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await Users.findOne({ 
                where: { 
                    uuid: decoded.id,
                    email: decoded.email 
                } 
            });

            if (!user) {
                return res.json({ success: false });
            }

            return res.json({ success: true, email: user.email, name: user.name, id: user.uuid, image: user.image });
        } catch (error) {
            return res.json({ success: false, message: 'Token tidak valid.' });
        }
    } catch (error) {
        return res.json({ success: false });     
    }
});

router.get('/get/by-id/:id', async (req, res) => {
    try {
        const id = req.params.id;

        const user = await Users.findOne({
            where: {
                uuid: id
            }
        });

        if (!user) {
            return res.json({ success: false, message: 'Pengguna tidak ditemukan.' });
        }

        return res.json({ success: true, user: user });
    } catch (error) {
        res.json({ success: false, message: 'Gagal mendapatkan pengguna.' });
    }
});
//#endregion

//#region POST
router.post('/create-account', async (req, res) => {
    try {
        const newData = req.body;

        const existingUser = await Users.findOne({
            where: {
                email: newData.email
            }
        });

        if (existingUser) {
            if (existingUser.status === true) {
                return res.json({ success: false, message: 'Email sudah terdaftar.' });
            }
            else if (existingUser.status === false) {
                return res.json({ success: false, message: 'Email sudah terdaftar, tetapi belum diverifikasi.' });
            }
        }

        // Create recovery token
        const verificationToken = crypto.randomBytes(20).toString('hex');
        // Hash recovery token and password
        const hashedverificationToken = await bcrypt.hash(verificationToken, 10);
        const hashedPassword = await bcrypt.hash(newData.password, 10);

        // construct the verification link
        const verificationLink = `${clientURL}/auth/verify/${encodeURIComponent(newData.email)}/${encodeURIComponent(verificationToken)}`;

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: 'muliakopistm@gmail.com', // Replace with your email
                pass: 'dpwi iwek kuuh tbqh'    // Replace with your email password or app-specific password
            }
        });

        const mailOptions = {
            from: '"Viincraft Buket" <muliakopistm@gmail.com>',
            to: newData.email,
            subject: 'Account Verification',
            text: `Please click the link: ${verificationLink}`,
            html: `<p>Please verify your account by clicking the link below:</p><a href="${verificationLink}">Verify Account</a>`
        };

        try {
            await transporter.sendMail(mailOptions);

            // Create new user
            await Users.create({
                email: newData.email,
                phone_number: newData.phone_number,
                name: newData.name,
                image: '',
                address: {
                    district: '', // Ex: Kecamatan Cluring
                    subdistrict: '', // Ex: Desa Cluring
                    specific_address: '' // Ex: Jl. Raya Cluring No. 1 RT 01 RW 01
                },
                password: hashedPassword,
                verification_token: hashedverificationToken
            });

            res.json({ success: true, message: 'Akun berhasil dibuat. Silahkan cek email untuk verifikasi akun.' });
        } catch (error) {
            res.json({ success: false, message: 'Gagal mengirim email verifikasi akun.' });
        }
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: 'Gagal membuat akun.' });
    }
});

router.post('/verify/new-account', async (req, res) => {
    try {
        let { email, token } = req.body;
        email = decodeURIComponent(email);
        token = decodeURIComponent(token);

        const user = await Users.findOne({
            where: {
                email: email
            }
        });

        if (!user) {
            return res.json({ success: false, message: 'Email atau token tidak valid.' });
        }

        if (user.status === true) {
            return res.json({ success: false, message: 'Email sudah terverifikasi.' });
        }

        const isTokenValid = await bcrypt.compare(token, user.verification_token);

        if (!isTokenValid) {
            return res.json({ success: false, message: 'Email atau token tidak valid.' });
        }

        await Users.update(
            {
                status: true,
                verification_token: null
            },
            { where: { email: email } });

        res.json({ success: true, message: 'Akun berhasil diverifikasi.' });

    } catch (error) {
        res.json({ success: false, message: 'Gagal menverifikasi akun.' });
    }
});

router.post('/login', async (req, res) => {
    try {
        const data = req.body;

        const user = await Users.findOne({
            where: {
                email: data.email
            }
        });

        if (!user) {
            return res.json({ success: false, message: 'Email atau password salah.' });
        }

        if (user.status === false) {
            return res.json({ success: false, message: 'Email belum terverifikasi.' });
        }

        const isPasswordValid = await bcrypt.compare(data.password, user.password);

        if (!isPasswordValid) {
            return res.json({ success: false, message: 'Email atau password salah.' });
        }


        const token = jwt.sign({ id: user.uuid, email: user.email, name: user.name, role: 'user' }, process.env.JWT_SECRET, {
            expiresIn: '2h',
        });

        return res.json({ success: true, message: 'Berhasil login.', token: token });
    } catch (error) {
        res.json({ success: false, message: 'Gagal login.' });
    }
});
//#endregion

//#region PUT/PATCH
router.patch('/update/by-id/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const newData = req.body;

        const [rowsUpdated] = await Users.update(newData, {
            where: {
                uuid: id
            }
        });

        if (rowsUpdated === 0) {
            return res.json({ success: false, message: 'User tidak ditemukan.' });
        }

        return res.json({ success: true, message: 'User berhasil diperbarui.' });
    } catch (error) {
        res.json({ success: false, message: 'Gagal memperbarui user.' });
    }
})
router.patch('/auth/change-password/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const data = req.body;

        const user = await Users.findOne({
            where: {
                uuid: id
            }
        });

        if (!user) {
            return res.json({ success: false, message: 'User tidak ditemukan.' });
        }

        const isPasswordValid = await bcrypt.compare(data.password, user.password);

        if (!isPasswordValid) {
            return res.json({ success: false, message: 'Password salah.' });
        }

        if (data.password === data.new_password) {
            return res.json({ success: false, message: 'Password baru tidak boleh sama dengan password lama.' });
        }

        const hashedPassword = await bcrypt.hash(data.new_password, 10);

        await Users.update(
            {
                password: hashedPassword
            },
            { where: { uuid: id } });

        return res.json({ success: true, message: 'Password berhasil diperbarui.' });
    } catch (error) {
        res.json({ success: false, message: 'Gagal memperbarui password.' });
    }
});
//#endregion

module.exports = router;