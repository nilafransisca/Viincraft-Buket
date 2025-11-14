import React, { useEffect, useState } from 'react'
import Loading from '../../components/Loading';
import NavbarUser from '../../components/NavbarUser';
import axios from 'axios';
import OrderDetailUser from '../../components/OrderDetailUser';
import UploadPaymentForm from '../../components/UploadPaymentForm';
import Swal from 'sweetalert2';

function PesananSaya() {
    const apiURL = import.meta.env.VITE_API_URL;
    const productPlaceholderImage = import.meta.env.VITE_PRODUCT_PLACEHOLDER_IMAGE;
    const productImagesURL = apiURL + '/assets/images/products';
    const [categories, setCategories] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loginData, setLoginData] = useState({});
    const [orders, setOrders] = useState([]);
    const [filteredOrders, setFilteredOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState({});
    const [openDetailModal, setOpenDetailModal] = useState(false);
    const [openUploadPaymentModal, setOpenUploadPaymentModal] = useState(false);
    const [filterValue, setFilterValue] = useState('');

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

                    const categoriesRes = await axios.get(`${apiURL}/categories/get/all`);
                    if (categoriesRes.data.success) {
                        setCategories(categoriesRes.data.categories);
                    }

                    const ordersRes = (await axios.get(`${apiURL}/orders/get/by-user-id/${response.data.id}`)).data;
                    if (ordersRes.success) {
                        setOrders(ordersRes.orders);
                        setFilteredOrders(ordersRes.orders);
                    }
                }
                else {
                    localStorage.removeItem('token');
                    window.location.href = '/auth/login';
                }
            }
            else {
                window.location.href = '/auth/login';
            }
            setIsLoading(false);
        }

        fetchData();
    }, []);

    if (isLoading) {
        return <Loading />
    }

    const formatRupiah = (number) => {
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(number);
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const options = { day: 'numeric', month: 'long', year: 'numeric' };
        return date.toLocaleDateString('id-ID', options);
    };

    const convertToSlug = (str) => {
        return str.toLowerCase().replace(/ /g, '-');
    };

    // Render status badge berdasarkan status pesanan
    const renderStatusBadge = (status) => {
        switch (status) {
            case "Menunggu Konfirmasi Admin":
                return <span className="px-2 py-1 text-xs rounded-full bg-amber-100 text-amber-700">Menunggu Konfirmasi Admin</span>;
            case "Menunggu Pembayaran":
                return <span className="px-2 py-1 text-xs rounded-full bg-pink-100 text-pink-700">Menunggu Pembayaran</span>;
            case "Diproses":
                return <span className="px-2 py-1 text-xs rounded-full bg-purple-100 text-purple-700">Diproses</span>;
            case "Dikirim":
                return <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700">Dikirim</span>;
            case "Selesai":
                return <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-700">Selesai</span>;
            case "Ditolak":
                return <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-700">Ditolak</span>;
            default:
                return <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700">Unknown</span>;
        }
    };
    // Render tombol aksi berdasarkan status pesanan
    const renderActionButton = (order) => {
        switch (order.order_status) {
            case "Menunggu Pembayaran":
                return (
                    <button
                        onClick={() => handleUploadPayment(order)}
                        className="px-3 py-1 bg-pink-800 text-white text-sm rounded-md hover:bg-pink-900 transition-colors cursor-pointer"
                    >
                        Upload Bukti
                    </button>
                );
            case "Dikirim":
                return (
                    <button
                        onClick={() => handleCompleteOrder(order.uuid)}
                        className="px-3 py-1 bg-green-600 text-white text-sm rounded-md hover:bg-green-700 transition-colors cursor-pointer"
                    >
                        Pesanan Diterima
                    </button>
                );
            default:
                return (
                    <></>
                );
        }
    };

    const handleOpenDetail = (order) => {
        setSelectedOrder(order);
        setOpenDetailModal(true);
    };

    const handleUploadPayment = (order) => {
        setSelectedOrder(order);
        setOpenUploadPaymentModal(true);
    };

    const handleCompleteOrder = (orderID) => {
        Swal.fire({
            title: 'Apakah anda yakin pesanan telah anda terima?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Ya, terima pesanan',
            cancelButtonText: 'Batal',
        }).then((result) => {
            if (result.isConfirmed) {
                axios.patch(`${apiURL}/orders/update/order-status/by-id/${orderID}`, {
                    order_status: 'Selesai',
                    rejected_reason: null
                }).then((response) => {
                    if (!response.data.success) {
                        Swal.fire({
                            icon: 'error',
                            title: 'Oops...',
                            text: 'Terjadi kesalahan saat menerima pesanan',
                            timer: 3000,
                            showConfirmButton: false,
                            timerProgressBar: true,
                            toast: true,
                            position: 'top-end',
                        });
                        return;
                    }
                    Swal.fire({
                        icon: 'success',
                        title: 'Pesanan berhasil diterima',
                        text: 'Senang sudah terima pesanan anda',
                        confirmButtonText: 'OK',
                    }).then(() => {
                        window.location.reload();
                    })
                })
            }
        })
    }

    const filterOrder = (filter) => {
        let filtered = [...orders];

        if (filter)
        {
            filtered = filtered.filter(order => order.order_status === filter);
        }

        setFilteredOrders(filtered);
        setFilterValue(filter);
    }

    return (
        <>
            <NavbarUser categories={categories} />
            <div className="pt-20 pb-10 px-4 md:px-6 max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-800">Pesanan Saya</h1>
                    <p className="text-gray-600">Kelola dan pantau status pesanan buket Anda</p>
                </div>

                {/* Filter Tabs */}
                <div className="mb-6 border-b">
                    <div className="flex overflow-x-auto">
                        {[
                            { label: 'Semua Pesanan', value: '' },
                            { label: 'Menunggu Konfirmasi Admin', value: 'Menunggu Konfirmasi Admin' },
                            { label: 'Menunggu Pembayaran', value: 'Menunggu Pembayaran' },
                            { label: 'Diproses', value: 'Diproses' },
                            { label: 'Dikirim', value: 'Dikirim' },
                            { label: 'Ditolak', value: 'Ditolak' },
                            { label: 'Selesai', value: 'Selesai' }
                        ].map((btn, idx) => (
                            <button
                                key={idx}
                                className={`px-4 py-2 font-medium cursor-pointer
                    ${filterValue === btn.value
                                        ? 'text-pink-800 border-b-2 border-pink-800'
                                        : 'text-gray-500 hover:text-gray-700'
                                    }`}
                                onClick={() => filterOrder(btn.value)}
                            >
                                {btn.label}
                            </button>
                        ))}
                    </div>
                </div>

                {filteredOrders.length === 0 ? (
                    <div className="text-center py-16">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-pink-100 text-pink-500 mb-4">
                            <i className="fas fa-shopping-bag text-2xl"></i>
                        </div>
                        <h2 className="text-xl font-semibold text-gray-800 mb-2">Belum Ada Pesanan</h2>
                        <p className="text-gray-600 mb-4">Anda belum memiliki pesanan saat ini</p>
                        <a href={`/product/${convertToSlug(categories[0].name)}`} className="px-4 py-2 bg-pink-800 text-white rounded-md hover:bg-pink-900 transition-colors">
                            Mulai Belanja
                        </a>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredOrders.map((order, index) => (
                            <div key={index} className="bg-white rounded-lg shadow-md p-4 border border-gray-100">
                                <div className="flex justify-between items-center mb-3 pb-3 border-b">
                                    <div>
                                        <div className="text-sm text-gray-500">{formatDate(order.createdAt)}</div>
                                    </div>
                                    <div className="flex flex-col items-end">
                                        {renderStatusBadge(order.order_status)}
                                        <span className="font-semibold text-pink-800 mt-1">{formatRupiah(order.total_price)}</span>
                                    </div>
                                </div>
                                {/* Item Preview (hanya menampilkan item pertama jika ada banyak) */}
                                <div className="flex mb-3">
                                    <img src={`${productImagesURL}/${order.order_items[0].product.image || productPlaceholderImage}`} alt={order.order_items[0].product.name} className="w-16 h-16 object-cover rounded-md mr-3" />
                                    <div>
                                        <h3 className="font-medium">{order.order_items[0].product.name}</h3>
                                        <p className="text-sm text-gray-500">
                                            {order.order_items.length > 1 ? `dan ${order.order_items.length - 1} item lainnya` : '1 item'}
                                        </p>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex justify-between items-center">
                                    <button
                                        onClick={() => handleOpenDetail(order)}
                                        className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-md hover:bg-gray-200 transition-colors cursor-pointer"
                                    >
                                        Lihat Detail
                                    </button>
                                    {renderActionButton(order)}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* View Detail Modal */}
            {openDetailModal && (
                <OrderDetailUser open={openDetailModal} onOpenChange={setOpenDetailModal} order={selectedOrder} />
            )}

            {openUploadPaymentModal && (
                <UploadPaymentForm open={openUploadPaymentModal} onOpenChange={setOpenUploadPaymentModal} order={selectedOrder} />
            )}
        </>
    )
}

export default PesananSaya
