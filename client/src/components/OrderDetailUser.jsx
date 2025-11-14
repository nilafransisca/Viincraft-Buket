import { Dialog } from 'radix-ui'
import React from 'react'

function OrderDetailUser({ open, onOpenChange, order }) {

    const apiURL = import.meta.env.VITE_API_URL;
    const productPlaceholderImage = import.meta.env.VITE_PRODUCT_PLACEHOLDER_IMAGE;
    const productImagesURL = apiURL + '/assets/images/products'; 

    const formatAddress = (address) => {
        address = JSON.parse(address);
        return `${address.specific_address}, Desa/Kel. ${address.subdistrict}, Kec. ${address.district}`
    }

    const formatRupiah = (number) => {
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(number);
    }

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const options = { day: 'numeric', month: 'long', year: 'numeric' };
        return date.toLocaleDateString('id-ID', options);
    }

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

    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" />
                <Dialog.Content className="bg-white rounded-lg w-full max-w-2xl p-4 shadow-lg max-h-[90vh] overflow-y-auto z-51 fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                    <div className='p-4 border-b flex flex-col'>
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
                        <Dialog.Description>
                            {renderStatusBadge(order.order_status)}
                        </Dialog.Description>
                    </div>

                    {/* Informasi Pengiriman */}
                    <div className="rounded-lg p-3 bg-gray-50 mb-6">
                        <p className='text-sm text-gray-900 mb-1'>
                            Nama Penerima: <span className="font-semibold">{order.recipient_name}</span>
                        </p>
                        <p className='text-sm text-gray-900 mb-1'>
                            No. Telepon: <span className="font-semibold">{order.recipient_phone_number}</span>
                        </p>
                        <p className='text-sm text-gray-900 mb-1'>
                            Alamat Pengiriman: <span className="font-semibold">{formatAddress(order.shipping_address)}</span>
                        </p>
                        <p className='text-sm text-gray-900 mb-1'>
                            Total Harga: <span className="font-semibold">{formatRupiah(order.total_price)}</span>
                        </p>
                        <p className='text-sm text-gray-900 mb-1'>
                            Tanggal Pemesanan: <span className="font-semibold">{formatDate(order.createdAt)}</span>
                        </p>
                    </div>

                    {/* Produk dalam pesanan */}
                    <div className="mb-4">
                        <h3 className="font-medium text-gray-800 mb-2 border-b pb-1">Produk yang Dipesan</h3>
                        <div className="space-y-3 mt-2">
                            {order.order_items.map((item, index) => (
                                <div key={index} className="flex justify-between items-center p-2 border-b">
                                    <div className="flex items-center">
                                        <img src={`${productImagesURL}/${item.product.image || productPlaceholderImage}`} alt={item.product.name} className="w-16 h-16 object-cover rounded-md mr-3" />
                                        <div>
                                            <h4 className="font-medium">{item.product.name}</h4>
                                            <p className="text-sm text-gray-500">{formatRupiah(item.product.price)} x {item.quantity}</p>
                                        </div>
                                    </div>
                                    <div className="text-right font-medium text-pink-800">
                                        {formatRupiah(item.sub_price)}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="text-right mt-3 font-semibold">
                            <span className="text-gray-700">Total: </span>
                            <span className="text-pink-800">{formatRupiah(order.total_price)}</span>
                        </div>
                    </div>

                    {order.rejected_reason && (
                        <div className="mb-4">
                            <h3 className="font-medium text-gray-800 mb-2 border-b pb-1">Alasan Penolakan</h3>
                            <p className="text-gray-700">{order.rejected_reason}</p>
                        </div>
                    )}
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    )
}

export default OrderDetailUser
