import axios from 'axios';
import { Dialog } from 'radix-ui'
import React, { useEffect, useRef, useState } from 'react'
import { FaPlus } from 'react-icons/fa';
import Swal from 'sweetalert2';

function UploadPaymentForm({ open, onOpenChange, order }) {
    const apiURL = import.meta.env.VITE_API_URL;
    const paymentImagesURL = apiURL + '/assets/images/payments';
    const [file, setFile] = useState(null);
    const [dragActive, setDragActive] = useState(false);
    const fileInputRef = useRef(null);
    const [payment, setPayment] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        (async () => {
            const response = (await axios.get(`${apiURL}/payments/get/by-order-id/${order.uuid}`)).data;

            if (response.success) {
                setPayment(response.payment);
            }
            setIsLoading(false);
        })();
    }, []);

    if (isLoading) {
        return null;
    }

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile && ['image/jpeg', 'image/png', 'image/jpg'].includes(selectedFile.type)) {
            setFile(selectedFile);
        } else {
            Swal.fire({
                icon: 'error',
                title: 'Oops...',
                text: 'Format file harus JPG, JPEG, atau PNG.',
                timer: 3000,
                showConfirmButton: false,
                timerProgressBar: true,
                toast: true,
                position: 'top-end',
            });
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragActive(false);
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile && ['image/jpeg', 'image/png', 'image/jpg'].includes(droppedFile.type)) {
            setFile(droppedFile);
        } else {
            Swal.fire({
                icon: 'error',
                title: 'Oops...',
                text: 'Format file harus JPG, JPEG, atau PNG.',
                timer: 3000,
                showConfirmButton: false,
                timerProgressBar: true,
                toast: true,
                position: 'top-end',
            });
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setDragActive(true);
    };

    const handleDragLeave = () => {
        setDragActive(false);
    };

    const renameFile = (file) => {
        const timestamp = Date.now();
        const ext = file.name.split('.').pop();
        const base = file.name.substring(0, file.name.lastIndexOf('.')).replace(/\s+/g, '_');
        return new File([file], `${timestamp}_${base}.${ext}`, { type: file.type });
    }

    const onSubmit = async () => {
        if (!file) {
            Swal.fire({
                icon: 'error',
                title: 'Oops...',
                text: 'Bukti pembayaran harus diupload!',
                timer: 3000,
                showConfirmButton: false,
                timerProgressBar: true,
                toast: true,
                position: 'top-end',
            });
            return;
        }

        Swal.fire({
            title: 'Mengirim data...',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        let renamedFileName = '';
        try {
            const proofImage = renameFile(file);
            const formData = new FormData();

            formData.append('image', proofImage);

            const uploadImageRes = (await axios.post(`${apiURL}/upload-images/payment`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })).data;

            if (!uploadImageRes || !uploadImageRes.success) {
                Swal.close();
                Swal.fire({
                    title: 'Gagal!',
                    text: 'Terjadi kesalahan saat mengunggah gambar.',
                    icon: 'error',
                    timer: 3000,
                    showConfirmButton: false,
                    timerProgressBar: true,
                    toast: true,
                    position: 'top-end',
                });
                return;
            }

            renamedFileName = proofImage.name;
            const response = (await axios.post(`${apiURL}/payments/create-payment/${order.uuid}`, { proof_image: renamedFileName })).data;

            if (response.success) {
                Swal.close();
                onOpenChange(false);
                setTimeout(() => {
                    Swal.fire({
                        title: 'Berhasil!',
                        text: 'Bukti pembayaran berhasil diupload.',
                        icon: 'success',
                        confirmButtonText: 'OK',
                    }).then(() => {
                        window.location.reload();
                    });
                }, 100);
            }
            else {
                if (renamedFileName !== '') {
                    await axios.delete(`${apiURL}/upload-images/payment/${renamedFileName}`);
                }
                Swal.close();
                Swal.fire({
                    title: 'Gagal!',
                    text: 'Terjadi kesalahan saat mengunggah gambar.',
                    icon: 'error',
                    timer: 3000,
                    showConfirmButton: false,
                    timerProgressBar: true,
                    toast: true,
                    position: 'top-end',
                })
                console.log(response);
            }
        } catch (error) {
            if (renamedFileName !== '') {
                await axios.delete(`${apiURL}/upload-images/payment/${renamedFileName}`);
            }
            Swal.close();
            Swal.fire({
                title: 'Gagal!',
                text: 'Terjadi kesalahan saat mengunggah gambar.',
                icon: 'error',
                timer: 3000,
                showConfirmButton: false,
                timerProgressBar: true,
                toast: true,
                position: 'top-end',
            })
            console.log(error);
        }
    }

    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/50" />
                <Dialog.Content className='bg-white rounded-lg w-full max-w-2xl p-4 shadow-lg max-h-[90vh] overflow-y-auto z-51 fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2'>
                    <div className='p-4 border-b flex flex-col'>
                        <div className="flex justify-between items-center">
                            <Dialog.Title className="text-2xl font-semibold">Upload Bukti Pembayaran</Dialog.Title>
                            <Dialog.Close asChild>
                                <button className="hover:text-gray-700 cursor-pointer">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </Dialog.Close>
                        </div>
                        <Dialog.Description className="mt-2 text-sm text-gray-700">
                            Upload bukti pembayaran untuk melakukan konfirmasi pembayaran.
                        </Dialog.Description>
                    </div>

                    {payment ? (
                        <>
                            {/* Image */}
                            <div className='mb-4'>
                                <label className="block mb-2 font-medium">Foto Bukti Pembayaran</label>
                                <div
                                    className={`border-dashed border-2 rounded-lg p-4 flex flex-col items-center justify-center h-64 bg-gray-50 transition-colors duration-200 border-gray-300 hover:bg-gray-100 cursor-pointer`}

                                >
                                    <div className="text-center">
                                        <img
                                            src={`${paymentImagesURL}/${payment.proof_image}`}
                                            alt="Preview"
                                            className="max-h-40 mx-auto mb-2"
                                        />
                                    </div>
                                </div>
                                <p className='text-sm text-gray-500'>Anda sudah mengunggah bukti pembayaran.</p>
                            </div>

                            {/* Button */}
                            <div className="flex justify-end mt-4">
                                <Dialog.Close asChild>
                                    <button
                                        type="button"
                                        className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400 cursor-pointer mr-2"
                                    >
                                        Batal
                                    </button>
                                </Dialog.Close>
                            </div>
                        </>
                    ) : (
                        <>
                            {/* Image */}
                            <div className='mb-4'>
                                <label className="block mb-2 font-medium">Tambah Foto</label>
                                <div
                                    className={`border-dashed border-2 rounded-lg p-4 flex flex-col items-center justify-center h-64 bg-gray-50 transition-colors duration-200 ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-400'
                                        }`}
                                    onDrop={handleDrop}
                                    onDragOver={handleDragOver}
                                    onDragLeave={handleDragLeave}
                                >
                                    {file ? (
                                        <div className="text-center">
                                            <img
                                                src={URL.createObjectURL(file)}
                                                alt="Preview"
                                                className="max-h-40 mx-auto mb-2"
                                            />
                                            <p>{file.name}</p>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="w-12 h-12 rounded-full flex items-center justify-center border-2 border-gray-400 mb-2">
                                                <FaPlus className="text-gray-400" />
                                            </div>
                                            <p className="text-center text-gray-500">Drag file di sini atau klik "Choose File"</p>
                                        </>
                                    )}
                                </div>

                                <div className="mt-2 flex items-center">
                                    <button
                                        type='button'
                                        onClick={() => fileInputRef.current.click()}
                                        className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400 cursor-pointer"
                                    >
                                        Choose File
                                    </button>
                                    <input
                                        ref={fileInputRef}
                                        type='file'
                                        accept='.png, .jpg, .jpeg'
                                        className='hidden'
                                        onChange={handleFileChange}
                                    />
                                    <span className="ml-3 text-sm text-gray-500 truncate max-w-[200px]">
                                        {file?.name || 'Tidak ada file dipilih'}
                                    </span>
                                </div>
                            </div>

                            {/* Button */}
                            <div className="flex justify-end mt-4">
                                <Dialog.Close asChild>
                                    <button
                                        type="button"
                                        className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400 cursor-pointer mr-2"
                                    >
                                        Batal
                                    </button>
                                </Dialog.Close>
                                <button
                                    type="button"
                                    className="bg-pink-800 text-white px-4 py-2 rounded hover:bg-pink-900 cursor-pointer"
                                    onClick={onSubmit}
                                >
                                    Upload
                                </button>
                            </div>
                        </>
                    )}
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}

export default UploadPaymentForm
