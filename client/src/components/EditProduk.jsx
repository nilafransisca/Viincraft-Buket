import React from 'react'
import { Dialog } from 'radix-ui';
import * as Yup from 'yup';
import Swal from 'sweetalert2';
import axios from 'axios';
import ProdukForm from './ProdukForm';

function EditProduk({ open, onOpenChange, product }) {
    if (!open) {
        return null;
    }

    const apiURL = import.meta.env.VITE_API_URL;

    const jsonParse = (str) => {
        try {
            return JSON.parse(str);
        } catch (error) {
            return str;
        }
    };

    const initialValues = {
        namaProduk: product.name,
        deskripsi: product.description,
        spesifikasi: jsonParse(product.specification)?.array || [""],
        kategori: product.category_id,
        harga: product.price,
        statusBarang: product.is_available ? 'Aktif' : 'Tidak Aktif',
        foto: null,
    }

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
        console.log(values);
        Swal.fire({
            title: 'Mengirim data...',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            },
        })

        let renamedFileName = '';
        const oldImageName = product.image;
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
                        position: 'top-end',
                    });
                    return;
                }

                renamedFileName = renamedFile.name;
            }

            // Hapus item kosong ('' atau string whitespace)
            const cleanedSpesifikasi = values.spesifikasi
                .map((item) => item.trim()) // bersihkan spasi
                .filter((item) => item.length > 0);

            // 2. Kirim JSON Data
            const jsonData = {
                description: values.deskripsi,
                specification: cleanedSpesifikasi.length > 0 ? { array: cleanedSpesifikasi } : null,
                price: values.harga,
                is_available: values.statusBarang === 'Aktif',
                image: renamedFileName === '' ? oldImageName : renamedFileName,
            };

            const response = (await axios.patch(`${apiURL}/products/update-product/by-id/${product.id}`, jsonData)).data;
            
            if (response.success) {
                if (renamedFileName !== '') {
                    // Hapus gambar lama
                    await axios.delete(`${apiURL}/upload-images/product/${oldImageName}`);
                }
                Swal.close();
                onOpenChange(false);
                setTimeout(() => {
                    Swal.fire({
                        title: 'Berhasil!',
                        text: response.message,
                        icon: 'success',
                        confirmButtonText: 'OK',
                    }).then(() => {
                        window.location.reload();
                    });
                }, 100);
            }
            else {
                if (renamedFileName !== '') {
                    // Hapus gambar baru
                    await axios.delete(`${apiURL}/upload-images/product/${renamedFileName}`);
                }
                Swal.close();
                
                Swal.fire({
                    title: 'Gagal!',
                    text: response.message,
                    icon: 'error',
                    timer: 3000,
                    showConfirmButton: false,
                    timerProgressBar: true,
                    toast: true,
                    position: 'top-end',
                })
            }
        } catch (error) {
            console.log(error);
            if (renamedFileName !== '') {
                // Hapus gambar baru
                await axios.delete(`${apiURL}/upload-images/product/${renamedFileName}`);
            }
            Swal.close();
            Swal.fire({
                title: 'Gagal!',
                text: 'Terjadi kesalahan saat mengirim data.',
                icon: 'error',
                timer: 3000,
                showConfirmButton: false,
                timerProgressBar: true,
                toast: true,
                position: 'top-end',
            });
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/50 z-9" />
                <Dialog.Content className="fixed z-10 top-1/2 left-1/2 max-h-[90vh] w-full max-w-4xl -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg overflow-y-auto">
                    <div className='p-6'>
                        <div className="flex justify-between items-center mb-4">
                            <Dialog.Title className="text-2xl font-bold">Edit Produk</Dialog.Title>
                            <Dialog.Close asChild>
                                <button className="text-gray-500 hover:text-gray-700 cursor-pointer">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </Dialog.Close>
                        </div>
                        <Dialog.Description className="mb-4 text-gray-600">Silakan ubah informasi produk.</Dialog.Description>

                        <ProdukForm initialValues={initialValues} validationSchema={validationSchema} onSubmit={handleSubmit} mode="edit" product={product} />
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    )
}

export default EditProduk
