import React from 'react'
import {
    FaFileAlt,
    FaStore,
    FaChartLine,
    FaDollarSign,
    FaExchangeAlt
} from "react-icons/fa";
import { Link, useLocation } from 'react-router-dom';

function SidebarAdmin() {
    // Menggunakan useLocation hook untuk mendapatkan path saat ini
    const location = useLocation();
    const logo = `/assets/images/logovin.png`;
    const currentPath = location.pathname;
    // Daftar menu dengan properti icon, text, dan path untuk navigasi
    const menuItems = [
        { icon: FaChartLine, text: "Dashboard", path: "/admin/dashboard" },
        { icon: FaStore, text: "Produk", path: "/admin/products" },
        { icon: FaFileAlt, text: "Pesanan", path: "/admin/orders" },
        { icon: FaFileAlt, text: "Laporan Penjualan", path: "/admin/selling-report" },
    ];

    return (
        <div className="w-64 bg-[#6D253C] text-white fixed h-screen z-2">
            <div className="p-4 flex justify-center">
                <img src={logo} alt="Vincraft Bouquet" className="w-24" />
            </div>
            <nav className="mt-6">
                {menuItems.map((item, index) => {
                    const Icon = item.icon;
                    const isActive = currentPath === item.path;

                    return (
                        <Link
                            key={index}
                            to={item.path}
                            className={`px-4 py-3 flex items-center ${isActive ? "bg-[#8e3350]" : "hover:bg-[#8e3350]"
                                } cursor-pointer no-underline text-white`}
                        >
                            <span className="mr-3">
                                <Icon />
                            </span>
                            <span>{item.text}</span>
                        </Link>
                    );
                })}
            </nav>
        </div>
    )
}

export default SidebarAdmin
