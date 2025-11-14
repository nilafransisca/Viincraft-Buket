import React from 'react'
import { Dialog } from 'radix-ui';
import Swal from 'sweetalert2';
import axios from 'axios';

function HapusProduk({ open, onOpenChange, productId, productName }) {
    if (!open) {
        return null;
    }

    const apiURL = import.meta.env.VITE_API_URL;

    const onSubmit = async () => {
        Swal.fire({
            title: 'Menghapus data...',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        try {
            const response = (await axios.delete(`${apiURL}/products/delete-product/by-id/${productId}`)).data;
            
            if (response.success) {
                if (response.imageName !== '') {
                    await axios.delete(`${apiURL}/upload-images/product/${response.imageName}`);
                }
                Swal.close();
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
                Swal.close();
                Swal.fire({
                    title: 'Gagal',
                    text: response.message,
                    icon: 'error',
                    showConfirmButton: false,
                    timer: 3000,
                    timerProgressBar: true,
                    toast: true,
                    position: 'top-end',
                });
            }
        } catch (error) {
            Swal.close();

            Swal.fire({
                title: 'Gagal',
                text: 'Terjadi kesalahan saat menghapus produk.',
                icon: 'error',
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true,
                toast: true,
                position: 'top-end',
            });
        }
    }

    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/50 z-9" />
                <Dialog.Content
                    className="fixed z-10 top-1/2 left-1/2 max-w-md w-full -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg p-6 focus:outline-none"
                >
                    <div className="text-center mb-6">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-red-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <Dialog.Title className="text-xl font-bold">Konfirmasi Hapus</Dialog.Title>
                        <Dialog.Description className="text-gray-600 mt-2">
                            Apakah anda yakin ingin menghapus produk <strong>{productName}</strong>? Tindakan ini tidak dapat dibatalkan.
                        </Dialog.Description>
                    </div>
                    <div className="flex space-x-3 justify-center">
                        <Dialog.Close asChild>
                            <button
                                className="px-6 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400 cursor-pointer"
                            >
                                Batal
                            </button>
                        </Dialog.Close>
                        <button
                            className="px-6 py-2 bg-red-500 text-white rounded hover:bg-red-600 cursor-pointer"
                            onClick={onSubmit}
                        >
                            Hapus
                        </button>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}

export default HapusProduk
