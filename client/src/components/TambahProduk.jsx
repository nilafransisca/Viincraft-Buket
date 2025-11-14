import { Dialog } from 'radix-ui'
import React from 'react'
import * as Yup from 'yup'
import axios from 'axios'
import Swal from 'sweetalert2'
import ProdukForm from './ProdukForm'

function TambahProduk({ open, onOpenChange, categories }) {
    if (!open) return null

    const apiURL = import.meta.env.VITE_API_URL;

    const initialValues = {
        namaProduk: '',
        deskripsi: '',
        spesifikasi: [''], // ← satu baris default
        kategori: '',
        harga: '',
        statusBarang: '',
        foto: null,
    };

    const validationSchema = Yup.object({
        namaProduk: Yup.string().required('Nama produk wajib diisi'),
        deskripsi: Yup.string(),
        spesifikasi: Yup.array(),
        kategori: Yup.string().required('Pilih kategori'),
        harga: Yup.number().typeError('Harga harus berupa angka').required('Harga wajib diisi'),
        statusBarang: Yup.string().required('Pilih status'),
    });

    const renameFile = (file) => {
        const timestamp = Date.now();
        const ext = file.name.split('.').pop();
        const base = file.name.substring(0, file.name.lastIndexOf('.')).replace(/\s+/g, '_');
        return new File([file], `${timestamp}_${base}.${ext}`, { type: file.type });
    }

    const uploadImage = async (formData) => {
        try {
            const response = (await axios.post(`${apiURL}/upload-images/product`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })).data;

            return response;
        }
        catch (error) {
            console.log(error);
            return null;
        }
    }

    const handleSubmit = async (values, { setSubmitting }) => {
        Swal.fire({
            title: 'Mengirim data...',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            },
        });

        let fileName = '';

        try {
            // 1. Upload Gambar (jika ada)
            if (values.foto) {
                const renamedFile = renameFile(values.foto);
                const uploadImageFormData = new FormData();
                uploadImageFormData.append('image', renamedFile);

                const uploadImageRes = await uploadImage(uploadImageFormData);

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
                        position: 'top-end'
                    });
                    return;
                }

                fileName = renamedFile.name;
            }

            // Hapus item kosong ('' atau string whitespace)
            const cleanedSpesifikasi = values.spesifikasi
                .map((item) => item.trim()) // bersihkan spasi
                .filter((item) => item.length > 0);

            // 2. Kirim JSON Data
            const jsonData = {
                name: values.namaProduk,
                description: values.deskripsi,
                specification: cleanedSpesifikasi.length > 0 ? { array: cleanedSpesifikasi } : null,
                category_id: values.kategori,
                price: values.harga,
                is_available: values.statusBarang === 'Aktif',
                image: fileName,
            };

            const response = await axios.post(`${apiURL}/products/create-product`, jsonData);
            
            if (response.data.success) {
                Swal.close();
                onOpenChange(false);

                setTimeout(() => {
                    Swal.fire({
                        title: 'Berhasil',
                        text: response.data.message,
                        icon: 'success',
                        confirmButtonText: 'OK',
                    }).then(() => {
                        window.location.reload();
                    });
                }, 100);
            } else {
                // Hapus gambar jika upload sukses tapi JSON gagal
                if (fileName) {
                    await axios.delete(`${apiURL}/upload-images/product/${fileName}`);
                }
                Swal.close();

                Swal.fire({
                    title: 'Gagal!',
                    text: response.data.message,
                    icon: 'error',
                    timer: 3000,
                    showConfirmButton: false,
                    timerProgressBar: true,
                    toast: true,
                    position: 'top-end'
                });
            }
        } catch (error) {
            Swal.close();

            // Jika upload gambar berhasil tapi ada error saat kirim JSON
            if (fileName) {
                try {
                    await axios.delete(`${apiURL}/upload-images/product/${fileName}`);
                } catch (deleteErr) {
                    console.error('Gagal menghapus gambar setelah error:', deleteErr);
                }
            }

            Swal.fire({
                title: 'Gagal!',
                text: 'Terjadi kesalahan saat mengirim data.',
                icon: 'error',
                timer: 3000,
                showConfirmButton: false,
                timerProgressBar: true,
                toast: true,
                position: 'top-end'
            });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/50 z-9" />
                <Dialog.Content className="fixed z-10 top-1/2 left-1/2 max-h-[90vh] w-full max-w-4xl -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg overflow-y-auto">
                    <div className='p-6'>
                        <div className="flex justify-between items-center mb-4">
                            <Dialog.Title className="text-2xl font-bold">Tambah Produk</Dialog.Title>
                            <Dialog.Close asChild>
                                <button className="text-gray-500 hover:text-gray-700 cursor-pointer">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </Dialog.Close>
                        </div>
                        <Dialog.Description className="mb-4 text-gray-600">Silakan lengkapi data produk yang ingin ditambahkan.</Dialog.Description>

                        <ProdukForm initialValues={initialValues} validationSchema={validationSchema} onSubmit={handleSubmit} categories={categories} />
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    )
}

export default TambahProduk
