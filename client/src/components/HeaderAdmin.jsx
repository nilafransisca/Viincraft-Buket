import React, { useEffect } from 'react'
import { useState } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

function HeaderAdmin() {
    const apiURL = import.meta.env.VITE_API_URL;
    const [name, setName] = useState('');

    useEffect(() => {
        async function fetchData() {
            const token = localStorage.getItem('token-admin');
            if (token) {
                const response = (await axios.get(`${apiURL}/admins/auth/verify-token`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                })).data;
                if (!response.success) {
                    localStorage.removeItem('token-admin');
                    window.location.href = '/admin/login';
                }
                else {
                    setName(response.name);
                }
            }
            else {
                window.location.href = '/admin/login';
            }
        }

        fetchData();
    }, []);

    const handleLogout = () => {
        Swal.fire({
            title: 'Konfirmasi Logout',
            text: 'Apakah Anda yakin ingin logout?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Ya, logout',
            cancelButtonText: 'Batal',
        }).then((result) => {
            if (result.isConfirmed) {
                localStorage.removeItem('token-admin');
                window.location.href = '/admin/login';
            }
            // Kalau batal, tidak terjadi apa-apa
        });
    };

    return (
        <header className="bg-white shadow-sm px-6 py-3 flex justify-between items-center pl-70 sticky top-0 w-full z-1">
            <h1 className="text-xl font-semibold">{name}</h1>
            <div className="flex items-center space-x-4">
                <button className="text-gray-600 hover:text-[#6D253C] flex items-center cursor-pointer" onClick={handleLogout}>
                    <span className="mr-1">Logout</span>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                </button>
            </div>
        </header>
    )
}

export default HeaderAdmin
