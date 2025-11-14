import React, { useState } from 'react';
import { Dialog } from 'radix-ui';
import Swal from 'sweetalert2';
import axios from 'axios';

function OrderDetail({ open, onOpenChange, order }) {
    const apiURL = import.meta.env.VITE_API_URL;
    const paymentImagesURL = apiURL + '/assets/images/payments';
    const productPlaceholderImage = import.meta.env.VITE_PRODUCT_PLACEHOLDER_IMAGE;
    const productImagesURL = apiURL + '/assets/images/products';
    const [statusValue, setStatusValue] = useState(order.order_status);
    const [rejectedReason, setRejectedReason] = useState('');

    const statuses = ['Menunggu Konfirmasi Admin', 'Menunggu Pembayaran', 'Diproses', 'Dikirim', 'Ditolak', 'Selesai'];

    const getAddress = () => {
        const address = JSON.parse(order.shipping_address);

        return `${address.specific_address}, ${address.postal_code}, Desa/Kel. ${address.subdistrict}, Kec. ${address.district}, ${address.city}, ${address.province}`
    }

    const formatRupiah = (number) => {
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(number);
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

    const getAvailableStatus = (currentStatus) => {
        const currentIndex = statuses.indexOf(currentStatus);
        return [currentStatus, ...statuses.slice(currentIndex + 1)];
    }

    const handleSubmit = async () => {
        if (statusValue === 'Ditolak' && rejectedReason === '') {
            Swal.fire({
                icon: 'error',
                title: 'Oops...',
                text: 'Alasan penolakan harus diisi!',
                timer: 3000,
                showConfirmButton: false,
                timerProgressBar: true,
                toast: true,
                position: 'top-end',
            });
            return;
        }

        Swal.fire({
            title: 'Mengubah status pesanan...',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        let adminID = null;
        const token = localStorage.getItem('token-admin');

        if (token) {
            const response = await axios.get(`${apiURL}/admins/auth/verify-token`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.data.success) {
                adminID = response.data.id;
            }
            else {
                Swal.close();
                Swal.fire({
                    icon: 'error',
                    title: 'Gagal',
                    text: 'Terjadi kesalahan, Coba refresh halaman.',
                    timer: 3000,
                    showConfirmButton: false,
                    timerProgressBar: true,
                    toast: true,
                    position: 'top-end',
                });
                return;
            }
        }


        try {
            const jsonData = {
                order_status: statusValue,
                rejected_reason: rejectedReason,
                admin_id: adminID
            };
            console.log(order);

            const response = (await axios.patch(`${apiURL}/orders/update/order-status/by-id/${order.uuid}`, jsonData)).data;
            Swal.close();

            if (response.success) {
                onOpenChange(false);
                setTimeout(() => {
                    Swal.fire({
                        title: 'Berhasil',
                        text: response.message,
                        icon: 'success',
                        confirmButtonText: 'OK',
                    }).then(() => {
                        window.location.reload();
                    })
                }, 100);
            }
            else {
                Swal.fire({
                    icon: 'error',
                    title: 'Gagal',
                    text: response.message,
                    timer: 3000,
                    showConfirmButton: false,
                    timerProgressBar: true,
                    toast: true,
                    position: 'top-end',
                });
            }
        } catch (error) {
            Swal.close();
            Swal.fire({
                icon: 'error',
                title: 'Gagal',
                text: 'Terjadi kesalahan saat mengubah status pesanan.',
                timer: 3000,
                showConfirmButton: false,
                timerProgressBar: true,
                toast: true,
                position: 'top-end',
            });
        }

    }

    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/50 flex items-center justify-center z-9" />
                <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto z-10">
                    <div className='p-4 border-b flex flex-col bg-[#6D253C] text-white'>
                        <div className="flex justify-between items-center">
                            <Dialog.Title className="text-2xl font-semibold">Detail Pesanan</Dialog.Title>
                            <Dialog.Close asChild>
                                <button className="hover:text-gray-700 cursor-pointer">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </Dialog.Close>
                        </div>
                        <Dialog.Description className="text-gray-200">
                            Ubah Status Pesanan Pelanggan
                        </Dialog.Description>
                    </div>
                    <div className='p-8'>
                        <div className="grid grid-cols-2 gap-4 mb-4">
                            <div>
                                <h4 className="text-xs font-semibold text-gray-500 mb-1">INFORMASI PELANGGAN</h4>
                                <p className="font-medium text-sm mb-1">{order.recipient_name}</p>
                                <p className="text-gray-500 text-xs">{order.recipient_phone_number}</p>
                            </div>
                            <div>
                                <h4 className="text-xs font-semibold text-gray-500 mb-1">INFORMASI PENGIRIMAN</h4>
                                <p className="text-xs">{getAddress()}</p>
                            </div>
                        </div>

                        <div className="outline-1 outline-gray-300 rounded-lg mb-4">
                            <div className="p-2 border-b border-b-gray-300 bg-gray-50">
                                <h4 className="font-semibold text-sm">Produk yang Dipesan</h4>
                            </div>
                            {order.order_items.map((item, index) => (
                                <div className="p-2 flex items-center" key={index}>
                                    <img src={`${productImagesURL}/${item.product.image || productPlaceholderImage}`} alt={item.product.name} className="w-12 h-12 rounded-md object-cover mr-3" />
                                    <div className="flex-1">
                                        <h5 className="font-medium text-sm">{item.product.name}</h5>
                                        <p className="text-gray-500 text-xs">{item.quantity} item</p>
                                    </div>
                                    <div className="font-medium text-sm">{formatRupiah(item.sub_price)}</div>
                                </div>
                            ))}
                        </div>

                        {/* User notes */}
                        <div className="outline-1 outline-gray-300 rounded-lg mb-4">
                            <div className="p-2 border-b border-b-gray-300 bg-gray-50">
                                <h4 className="font-semibold text-sm">Catatan Pengguna</h4>
                            </div>
                            <div className="p-2">
                                <p className="text-gray-950 text-xs">{order.notes || 'Tidak ada catatan'}</p>
                            </div>
                        </div>

                        {/* Payment proof */}
                        {order.payment && (
                            <div className='outline-1 outline-gray-300 rounded-lg mb-4'>
                                <div className="p-2 border-b border-b-gray-300 bg-gray-50">
                                    <h4 className="font-semibold text-sm">Bukti Pembayaran</h4>
                                </div>
                                <div
                                    className={`border-dashed border-2 rounded-lg p-4 flex flex-col items-center justify-center h-64 bg-gray-50 transition-colors duration-200 border-gray-300 hover:bg-gray-100 cursor-pointer`}

                                >
                                    <div className="text-center">
                                        <img
                                            src={`${paymentImagesURL}/${order.payment.proof_image}`}
                                            alt="Preview"
                                            className="max-h-40 mx-auto mb-2"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="outline-1 outline-gray-300 rounded-lg mb-4">
                            <div className="p-2 border-b border-b-gray-300 bg-gray-50 flex items-center justify-between">
                                <h4 className="font-semibold text-sm">Status Pesanan</h4>
                                <span className={`px-2 py-0.5 text-xs rounded-full ${getStatusColor(order.order_status)}`}>
                                    {order.order_status}
                                </span>
                            </div>
                            <div className='p-3'>
                                <select
                                    className="w-full rounded p-1.5 text-xs border-1 border-gray-300 focus:border-gray-500"
                                    value={statusValue}
                                    onChange={(e) => setStatusValue(e.target.value)}
                                >
                                    {getAvailableStatus(order.order_status).map((status, index) => (
                                        <option key={index} value={status}>{status}</option>
                                    ))}
                                </select>
                                {statusValue === 'Ditolak' && (
                                    <div className='mt-4'>
                                        <label htmlFor='reason' className='block text-sm font-medium text-gray-700'>
                                            Alasan <span className='text-pink-800'>*</span>
                                        </label>
                                        <textarea
                                            id='reason'
                                            name='reason'
                                            value={rejectedReason}
                                            onChange={(e) => setRejectedReason(e.target.value)}
                                            className="w-full rounded p-1.5 text-xs border-1 border-gray-300 focus:border-gray-500 mt-2" />
                                    </div>
                                )}
                                <button className="w-full mt-2 bg-[#6D253C] text-white py-1.5 rounded text-xs hover:bg-[#8e3350] cursor-pointer" onClick={handleSubmit}>
                                    Update Status Pesanan
                                </button>
                            </div>
                        </div>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    )
}

export default OrderDetail
