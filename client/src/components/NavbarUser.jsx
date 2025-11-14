import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { DropdownMenu } from 'radix-ui';
import axios from 'axios';
import Swal from 'sweetalert2';
import UserCart from './UserCart';
import CheckoutForm from './CheckoutForm';

function NavbarUser({ categories, refresh = null }) {
    const location = useLocation();
    const logo = `/assets/images/logovin.png`;
    const apiURL = import.meta.env.VITE_API_URL;
    const userImagesURL = apiURL + '/assets/images/users';
    const [loginData, setLoginData] = useState({});
    const [checkoutOpen, setCheckoutOpen] = useState(false);
    const [carts, setCarts] = useState([]);

    useEffect(() => {
        async function fetchData() {
            const token = localStorage.getItem('token');
            if (token) {
                const response = await axios.get(`${apiURL}/users/verify/token`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                if (response.data.success) {
                    setLoginData(response.data);
                }
                else {
                    setLoginData({});
                    localStorage.removeItem('token');
                }
            }
            else {
                setLoginData({});
            }
        }

        fetchData();
    }, []);

    // UseEffect for cart
    useEffect(() => {
        if (!loginData) return;


    }, [refresh, loginData]);

    const logout = () => {
        Swal.fire({
            title: 'Konfirmasi Logout',
            text: 'Apakah Anda yakin ingin logout?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Ya, logout',
            cancelButtonText: 'Batal',
        }).then((result) => {
            if (result.isConfirmed) {
                localStorage.removeItem('token');
                window.location.reload();
            }
            // Kalau batal, tidak terjadi apa-apa
        })
    }

    const convertToSlug = (str) => {
        return str.replace(/ /g, '-').toLowerCase();
    }

    return (
        <header className='bg-white shadow-lg fixed w-full z-50'>
            <div className='max-w-6xl mx-auto px-4 py-3 flex items-center justify-between'>
                <div className='flex items-center'>
                    <img src={logo} alt='Vincraft Buket' className='h-10' />
                </div>
                <nav className='hidden md:flex space-x-8'>
                    <a href="/" className='px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-pink-50'>
                        Beranda
                    </a>
                    {/* Dropdown product category */}
                    <DropdownMenu.Root>
                        <DropdownMenu.Trigger asChild>
                            <button className='flex items-center px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-pink-50 data-[state=open]:text-pink-800 data-[state=open]:bg-pink-100 cursor-pointer'>
                                Produk
                                <svg xmlns="http://www.w3.org/2000/svg" className="size-3 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>
                        </DropdownMenu.Trigger>
                        <DropdownMenu.Portal>
                            <DropdownMenu.Content className="mt-2 w-48 ml-28 bg-white rounded-md shadow-lg py-1 z-55" sideOffset={5}>
                                {categories.map((category) => (
                                    <DropdownMenu.Item key={category.id}>
                                        <Link to={`/product/${convertToSlug(category.name)}`}
                                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-pink-50">
                                            {category.name}
                                        </Link>
                                    </DropdownMenu.Item>
                                ))}
                            </DropdownMenu.Content>
                        </DropdownMenu.Portal>
                    </DropdownMenu.Root>

                    {location.pathname === '/' && (
                        <>
                            <a href="#about" className='px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-pink-50'>
                                Tentang
                            </a>
                            <a href="#contact" className='px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-pink-50'>
                                Kontak
                            </a>
                        </>
                    )}
                </nav>
                {loginData?.success ? (
                    <div className='flex items-center space-x-4'>
                        <UserCart refresh={refresh} userID={loginData.id} setOpenCheckoutForm={setCheckoutOpen} setCartsNavbar={setCarts} />
                        {/* Profile Icon with Dropdown */}
                        <DropdownMenu.Root>
                            <DropdownMenu.Trigger asChild>
                                <button
                                    className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-200 text-gray-600 hover:bg-gray-300 focus:outline-none cursor-pointer data-[state=open]:ring-2 data-[state=open]:ring-pink-500 data-[state=open]:ring-offset-2"
                                >
                                    {loginData?.image ? (
                                        <img src={userImagesURL + '/' + loginData.image} alt='User' className='w-10 h-10 rounded-full object-cover' />
                                    ) : (
                                        <i className="fas fa-user"></i>
                                    )}
                                </button>
                            </DropdownMenu.Trigger>
                            <DropdownMenu.Portal>
                                <DropdownMenu.Content className='mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-55'>
                                    <DropdownMenu.Item>
                                        <a href="/profil" className="px-4 py-2 text-gray-800 hover:bg-gray-100 hover:text-pink-900 flex items-center">
                                            <i className="fas fa-user mr-2"></i>
                                            Profil
                                        </a>
                                    </DropdownMenu.Item>
                                    <DropdownMenu.Item>
                                        <a href="/my-orders" className="px-4 py-2 text-gray-800 hover:bg-gray-100 hover:text-pink-900 flex items-center">
                                            <i className="fas fa-receipt mr-2"></i>
                                            Pesanan Saya
                                        </a>
                                    </DropdownMenu.Item>
                                    <DropdownMenu.Item>
                                        <button
                                            className="w-full text-left px-4 py-2 text-gray-800 hover:bg-gray-100 hover:text-pink-900 flex items-center cursor-pointer"
                                            onClick={logout}
                                        >
                                            <i className="fas fa-sign-out-alt mr-2"></i>
                                            Logout
                                        </button>
                                    </DropdownMenu.Item>
                                </DropdownMenu.Content>
                            </DropdownMenu.Portal>
                        </DropdownMenu.Root>
                    </div>
                ) : (
                    <Link to="/auth/register">
                        <button className="bg-pink-900 text-white px-4 py-2 rounded-md text-sm hover:bg-pink-600 cursor-pointer">
                            Beli Sekarang
                        </button>
                    </Link>
                )}
            </div>
            {checkoutOpen && (
                <CheckoutForm open={checkoutOpen} onOpenChange={setCheckoutOpen} carts={carts} userID={loginData.id} />
            )}
        </header >
    )
}

export default NavbarUser
