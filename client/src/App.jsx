import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import React from 'react';
import Homepage from './pages/User/Homepage';
import TentangKami from './pages/User/TentangKami';
import Register from './pages/User/Register';
import AktivasiAkun from './pages/User/AktivasiAkun';
import Login from './pages/User/Login';
import Produk from './pages/User/Produk';
import ProdukDetail from './pages/User/ProdukDetail';
import Dashboard from './pages/Admin/Dashboard';
import ProdukAdmin from './pages/Admin/ProdukAdmin';
import LoginAdmin from './pages/Admin/LoginAdmin';
import Profil from './pages/User/Profil';
import PesananSaya from './pages/User/PesananSaya';
import Pesanan from './pages/Admin/Pesanan';
import LaporanPenjualan from './pages/Admin/LaporanPenjualan';

function App() {

    return (
        <Router>
            <Routes>
                <Route index element={<Homepage />} />
                <Route path='/about' element={<TentangKami />} />
                <Route path='/profil' element={<Profil />} />
                <Route path='/my-orders' element={<PesananSaya />} />

                {/* Auth */}
                <Route path='/auth/register' element={<Register />} />
                <Route path='/auth/verify/:email/:token' element={<AktivasiAkun />} />
                <Route path='/auth/login' element={<Login />} />

                <Route path='/product/:category' element={<Produk />} />
                <Route path='/product/:category/:id' element={<ProdukDetail />} />

                {/* Admin */}
                <Route path='/admin/login' element={<LoginAdmin />} />
                <Route path='/admin/dashboard' element={<Dashboard />} />
                <Route path='/admin/products' element={<ProdukAdmin />} />
                <Route path='/admin/orders' element={<Pesanan />} />
                <Route path='/admin/selling-report' element={<LaporanPenjualan />} />
            </Routes>
        </Router>
    )
}

export default App
