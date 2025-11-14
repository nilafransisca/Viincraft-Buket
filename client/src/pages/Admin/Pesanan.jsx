import React, { useEffect, useState } from 'react'
import SidebarAdmin from '../../components/SidebarAdmin'
import HeaderAdmin from '../../components/HeaderAdmin'
import { FaSearch, FaFilter, FaInfoCircle } from 'react-icons/fa';
import axios from 'axios';
import OrderDetail from '../../components/OrderDetail';
import Loading from '../../components/Loading';

function Pesanan() {
    const apiURL = import.meta.env.VITE_API_URL;
    const productPlaceholderImage = import.meta.env.VITE_PRODUCT_PLACEHOLDER_IMAGE;
    const productImagesURL = apiURL + '/assets/images/products';
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [orders, setOrders] = useState([]);
    const [filteredOrders, setFilteredOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState({});
    const [openDetailModal, setOpenDetailModal] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            const response = await axios.get(`${apiURL}/orders/get/all`);
            if (response.data.success) {
                setOrders(response.data.orders);
                setFilteredOrders(response.data.orders);
            }
            setIsLoading(false);
        }
        fetchData();
    }, [])

    if (isLoading) {
        return <Loading />
    }

    // Fungsi untuk mendapatkan warna status
    const getStatusColor = (status) => {
        switch (status) {
            case 'Dikirim':
                return 'bg-blue-100 text-blue-700';
            case 'Diproses':
                return 'bg-purple-100 text-purple-700';
            case 'Menunggu Konfirmasi Admin':
                return 'bg-amber-100 text-amber-700';
            case 'Menunggu Pembayaran':
                return 'bg-pink-100 text-pink-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const options = { day: 'numeric', month: 'long', year: 'numeric' };
        return date.toLocaleDateString('id-ID', options);
    };

    const formatRupiah = (number) => {
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(number);
    };

    const handleOpenDetail = (order) => {
        setSelectedOrder(order);
        setOpenDetailModal(true);
    };

    const applyFilters = (status, query) => {
        let filtered = [...orders];

        if (status) {
            filtered = filtered.filter(order => order.order_status === status);
        }

        if (query) {
            filtered = filtered.filter(order =>
                order.uuid.toLowerCase().includes(query.toLowerCase())
            );
        }

        setFilteredOrders(filtered);
    };

    // Handler saat filter status berubah
    const handleFilterChange = (newStatus) => {
        setFilterStatus(newStatus);
        applyFilters(newStatus, searchQuery);
    };

    // Handler saat tombol search ditekan
    const onSearch = () => {
        applyFilters(filterStatus, searchQuery);
    };

    return (
        <div className='flex min-h-screen bg-gray-100'>
            <SidebarAdmin />
            <div className='flex-1 bg-gray-200'>
                <HeaderAdmin />
                {/* Dashboard Pesanan Content */}
                <main className="p-6 ml-64">
                    <div className="mb-6">
                        <h2 className="text-2xl font-semibold mb-4">Manajemen Pesanan</h2>

                        {/* Search bar & Filter */}
                        <div className="flex justify-between mb-6">
                            <div className="relative w-autp flex items-center gap-2">
                                <input
                                    type="text"
                                    placeholder="Cari berdasarkan ID..."
                                    className="pl-10 pr-4 py-2 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#6D253C] w-64"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                                <FaSearch className="absolute left-3 top-3 text-gray-400" />
                                <button onClick={onSearch} className="px-3 py-2 bg-[#6D253C] text-white text-sm rounded-md hover:bg-[#6D253C] transition-colors cursor-pointer">
                                    Search
                                </button>
                            </div>

                            <div className="flex items-center space-x-4">
                                <div className="flex items-center space-x-2">
                                    <FaFilter className="text-gray-500" />
                                    <select
                                        className="bg-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6D253C] cursor-pointer"
                                        value={filterStatus}
                                        onChange={(e) => handleFilterChange(e.target.value)}
                                    >
                                        <option value="">Semua</option>
                                        <option value="Menunggu Konfirmasi Admin">Menunggu Konfirmasi Admin</option>
                                        <option value="Menunggu Pembayaran">Menunggu Pembayaran</option>
                                        <option value="Diproses">Diproses</option>
                                        <option value="Dikirim">Dikirim</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Orders Table */}
                        <div className='bg-white p-6 rounded-lg shadow-sm mb-8'>
                            <div className='flex justify-between items-center mb-4'>
                                <h3 className="text-lg font-semibold">Daftar Pesanan</h3>
                                <p className="text-sm text-gray-500">Total: {filteredOrders.length} pesanan</p>
                            </div>
                            <div className='overflow-x-auto'>
                                <table className='w-full'>
                                    <thead>
                                        <tr className="text-left text-xs font-semibold text-gray-500 uppercase border-b">
                                            <th className="px-4 py-3">
                                                ID
                                            </th>
                                            <th className="px-4 py-3">Produk</th>
                                            <th className="px-4 py-3">Pelanggan</th>
                                            <th className="px-4 py-3">Tanggal</th>
                                            <th className="px-4 py-3">Total</th>
                                            <th className="px-4 py-3">Status</th>
                                            <th className="px-4 py-3">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className='divide-y'>
                                        {filteredOrders.map((order, index) => (
                                            <tr className="text-sm hover:bg-gray-50" key={index}>
                                                {/* ID Pesanan */}
                                                <td className="px-4 py-3 font-bold">{order.uuid}</td>
                                                {/* Overview Product */}
                                                <td className='px-4 py-3'>
                                                    <div className='flex items-center'>
                                                        <img src={`${productImagesURL}/${order.order_items[0].product.image || productPlaceholderImage}`} alt='Produk' className="w-10 h-10 mr-3 rounded-md object-cover" />
                                                        <span className="line-clamp-1">{order.order_items[0].product.name}</span>
                                                    </div>
                                                </td>
                                                {/* Nama Pelanggan */}
                                                <td className="px-4 py-3">{order.recipient_name}</td>
                                                {/* Tanggal Order */}
                                                <td className="px-4 py-3 text-gray-500">{formatDate(order.createdAt)}</td>
                                                {/* Total Harga */}
                                                <td className="px-4 py-3 font-medium">{formatRupiah(order.total_price)}</td>
                                                {/* Status */}
                                                <td className='px-4 py-3'>
                                                    <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(order.order_status)}`}>
                                                        {order.order_status}
                                                    </span>
                                                    {order.payment && order.order_status === 'Menunggu Pembayaran' && (
                                                        <div className='mt-2'>
                                                            <span className='px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700'>
                                                                Bukti telah diunggah
                                                            </span>
                                                        </div>
                                                    )}
                                                </td>
                                                {/* Aksi */}
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center space-x-2">
                                                        <button
                                                            className="px-3 py-1 text-xs bg-[#6D253C] text-white rounded hover:bg-[#8e3350] cursor-pointer"
                                                            onClick={() => handleOpenDetail(order)}
                                                        >
                                                            Detail
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {filteredOrders.length === 0 && (
                                            <tr>
                                                <td colSpan="6" className="px-4 py-3 text-center">
                                                    Tidak ada pesanan yang ditemukan.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </main>
            </div>

            {openDetailModal && (
                <OrderDetail open={openDetailModal} onOpenChange={setOpenDetailModal} order={selectedOrder} />
            )}
        </div>
    )
}

export default Pesanan
