const express = require('express');
const router = express.Router();
const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');

const ADDRESS_FOLDER = path.join(__dirname, '..', 'address');

// Province
router.get('/provinces', async (req, res) => {
    try {
        const response = await axios.get(process.env.PROVINCE_URL);

        return res.json({ success: true, provinces: response.data.data });
    } catch (error) {
        return res.json({ success: false, message: 'Gagal mendapatkan provinsi.' });
    }
})

// City
router.get('/cities/:provinceID', async (req, res) => {
    try {
        const provinceID = req.params.provinceID;
        const response = await axios.get(`${process.env.CITY_URL}/${provinceID}.json`);

        return res.json({ success: true, cities: response.data.data });
    } catch (error) {
        return res.json({ success: false, message: 'Gagal mendapatkan kota.' });
    }
});

// District
router.get('/districts/:cityID', async (req, res) => {
    console.log(req.params.cityID);
    try {
        const cityID = req.params.cityID;
        const response = await axios.get(`${process.env.DISTRICT_URL}/${cityID}.json`);

        return res.json({ success: true, districts: response.data.data });
    } catch (error) {
        return res.json({ success: false, message: 'Gagal mendapatkan kecamatan.' });
    }
});

// Subdistrict
router.get('/subdistricts/:districtID', async (req, res) => {
    try {
        const districtID = req.params.districtID;
        const response = await axios.get(`${process.env.SUBDISTRICT_URL}/${districtID}.json`);
        return res.json({ success: true, subdistricts: response.data.data });
    } catch (error) {
        return res.json({ success: false, message: 'Gagal mendapatkan kelurahan.' });
    }
});

// Get District Data
router.get('/get/districts', async (req, res) => {
    try {
        const districts = await fs.readFile(path.join(ADDRESS_FOLDER, '35.10.json'), 'utf-8');
        return res.json({ success: true, districts: JSON.parse(districts) });
    } catch (error) {
        return res.json({ success: false, message: 'Gagal mendapatkan data kecamatan.' });
    }
})

// Get Subdistrict Data
router.get('/get/subdistricts/:code', async (req, res) => {
    try {
        const code = req.params.code;
        const subdistricts = await fs.readFile(path.join(ADDRESS_FOLDER, `${code}.json`), 'utf-8');
        return res.json({ success: true, subdistricts: JSON.parse(subdistricts) });
    } catch (error) {
        return res.json({ success: false, message: 'Gagal mendapatkan data kelurahan.' });
    }
})



module.exports = router;