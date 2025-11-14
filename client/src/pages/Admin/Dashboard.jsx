import React, { useEffect } from 'react'
import SidebarAdmin from '../../components/SidebarAdmin'
import {
    FaTruck,
    FaBoxOpen,
    FaFileAlt,
    FaStore,
    FaBell,
    FaCalendarAlt,
    FaSearch
} from "react-icons/fa";
import { Link } from 'react-router-dom';
import { useState } from 'react';
import Loading from '../../components/Loading';
import axios from 'axios';
import HeaderAdmin from '../../components/HeaderAdmin';

function Dashboard() {
    const apiURL = import.meta.env.VITE_API_URL;
    const productImagesURL = apiURL + '/assets/images/products';
    const productPlaceholderImage = import.meta.env.VITE_PRODUCT_PLACEHOLDER_IMAGE;
    const [totalProducts, setTotalProducts] = useState(0);
    const [loading, setLoading] = useState(true);
    const [totalOrders, setTotalOrders] = useState(0);
    const [doneOrders, setDoneOrders] = useState(0);
    const [shippingOrders, setShippingOrders] = useState(0);
    const [topProducts, setTopProducts] = useState([]);

    useEffect(() => {
        async function fetchData() {
            const totalProductsRes = (await axios.get(`${apiURL}/products/get/total-products`)).data;

            if (totalProductsRes.success) {
                setTotalProducts(totalProductsRes.totalProducts);
            }

            const orderRes = (await axios.get(`${apiURL}/orders/get/info`)).data;

            if (orderRes.success) {
                setTotalOrders(orderRes.totalOrders);
                setDoneOrders(orderRes.doneOrders);
                setShippingOrders(orderRes.shippingOrders);
            }

            const topProductsRes = (await axios.get(`${apiURL}/order-items/get/top-products`)).data;

            if (topProductsRes.success) {
                setTopProducts(topProductsRes.data);
            }

            setLoading(false);
        }
        fetchData();
    }, []);


    if (loading) {
        return <Loading />
    }

    return (
        <div className='flex min-h-screen bg-gray-100'>
            <SidebarAdmin />

            {/* Main Content */}
            <div className='flex-1'>
                <HeaderAdmin />

                {/* Dashboard Content */}
                <main className="p-6 ml-64">
                    <div className="mb-6">
                        <h2 className="text-2xl font-semibold mb-4">Dashboard</h2>

                        {/* Stats cards */}
                        <div className="grid grid-cols-4 gap-6 mb-8">
                            <div className="bg-white p-6 rounded-lg shadow-sm flex items-center space-x-4">
                                <div className="p-3 rounded-full bg-blue-100 text-blue-500">
                                    <FaTruck className="text-xl" />
                                </div>
                                <div>
                                    <p className="text-lg font-semibold">{shippingOrders}</p>
                                    <p className="text-gray-500 text-sm">Dalam Pengiriman</p>
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-lg shadow-sm flex items-center space-x-4">
                                <div className="p-3 rounded-full bg-green-100 text-green-500">
                                    <FaBoxOpen className="text-xl" />
                                </div>
                                <div>
                                    <p className="text-lg font-semibold">{doneOrders}</p>
                                    <p className="text-gray-500 text-sm">Pembelian Selesai</p>
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-lg shadow-sm flex items-center space-x-4">
                                <div className="p-3 rounded-full bg-purple-100 text-purple-500">
                                    <FaFileAlt className="text-xl" />
                                </div>
                                <div>
                                    <p className="text-lg font-semibold">{totalOrders}</p>
                                    <p className="text-gray-500 text-sm">Total Pesanan</p>
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-lg shadow-sm flex items-center space-x-4">
                                <div className="p-3 rounded-full bg-pink-100 text-pink-500">
                                    <FaStore className="text-xl" />
                                </div>
                                <div>
                                    <p className="text-lg font-semibold">{totalProducts}</p>
                                    <p className="text-gray-500 text-sm">Jumlah Produk</p>
                                </div>
                            </div>
                        </div>

                        {/* Top Products */}
                        <div className="bg-white p-6 rounded-lg shadow-sm mb-8">
                            <h3 className="text-lg font-semibold mb-4">Produk Terlaris</h3>
                            <div className="grid grid-cols-3 gap-6">
                                {topProducts.map((item, index) => (
                                    <div key={index} className="flex items-center space-x-4">
                                        <img src={`${productImagesURL}/${item.product.image || productPlaceholderImage}`} alt={item.product.name} className="w-12 h-12 rounded-lg object-cover" />
                                        <div className="flex-1">
                                            <h4 className="text-sm font-medium">{item.product.name}</h4>
                                            <p className="text-xs text-gray-500">{item.total_quantity} terjual</p>
                                        </div>
                                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-[#F9E7EB] text-[#6D253C] text-xs font-bold">
                                            #{index + 1}
                                        </div>
                                    </div>
                                ))}
                                {topProducts.length === 0 && <p className="text-sm text-gray-500">Tidak ada produk terlaris</p>}
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    )
}

export default Dashboard
