import React, { useEffect, useState } from 'react'
import Loading from '../../components/Loading';
import axios from 'axios';
import { ErrorMessage, Field, Formik, Form } from 'formik';
import * as Yup from 'yup';
import Swal from 'sweetalert2';
import UbahPasswordForm from '../../components/UbahPasswordForm';
import EditUserProfilForm from '../../components/EditUserProfilForm';

function Profil() {
    const apiURL = import.meta.env.VITE_API_URL;
    const userImagesURL = apiURL + '/assets/images/users';
    const [loading, setLoading] = useState(true);
    const [userData, setUserData] = useState({});
    const [isEditing, setIsEditing] = useState(false);
    const [showPasswordChange, setShowPasswordChange] = useState(false);

    useEffect(() => {
        async function fetchData() {
            const token = localStorage.getItem('token');
            if (!token) {
                window.location.href = '/auth/login';
            }

            const tokenRes = (await axios.get(`${apiURL}/users/verify/token`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })).data;

            if (!tokenRes.success) {
                localStorage.removeItem('token');
                window.location.href = '/auth/login';
                return;
            }

            const userData = (await axios.get(`${apiURL}/users/get/by-id/${tokenRes.id}`)).data;

            if (!userData.success) {
                localStorage.removeItem('token');
                window.location.href = '/auth/login';
                return;
            }
            else {
                setUserData(userData.user);
            }

            setLoading(false);
        }

        fetchData();
    }, []);

    if (loading) return <Loading />

    const jsonParse = (str) => {
        try {
            return JSON.parse(str);
        } catch (error) {
            return str;
        }
    };

    const userAddress = jsonParse(userData.address);
    const editProfileInitialValues = {
        name: userData.name,
        email: userData.email,
        phone_number: userData.phone_number,
        address: {
            district: userAddress.district,
            subdistrict: userAddress.subdistrict,
            specific_address: userAddress.specific_address
        },
        foto: null
    };
    const changePasswordInitialValues = {
        password: '',
        new_password: '',
        confirm_password: ''
    };
    const editProfileValidationSchema = Yup.object({
        name: Yup.string().required('Nama harus diisi'),
        email: Yup.string().email('Email tidak valid').required('Email harus diisi'),
        phone_number: Yup.string()
            .matches(/^(?:\+62|0)8[1-9][0-9]{6,9}$/, 'Nomor HP Indonesia tidak valid')
            .required('Nomor HP wajib diisi'),
    })
    const changePasswordValidationSchema = Yup.object({
        password: Yup.string().required('Password wajib diisi'),
        new_password: Yup.string().min(6, 'Minimal 6 karakter').required('Password baru wajib diisi'),
        confirm_password: Yup.string().oneOf([Yup.ref('new_password'), null], 'Password tidak cocok').required('Konfirmasi password wajib diisi')
    });

    const handleChangePasswordSubmit = async (values) => {
        Swal.fire({
            title: 'Mengubah password...',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        try {
            const response = (await axios.patch(`${apiURL}/users/auth/change-password/${userData.uuid}`, {
                password: values.password,
                new_password: values.new_password
            })).data;
            Swal.close();
            if (response.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'Berhasil',
                    text: response.message,
                    confirmButtonText: 'OK',
                }).then(() => {
                    localStorage.removeItem('token');
                    window.location.href = '/auth/login';
                });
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
                text: 'Terjadi kesalahan',
                timer: 3000,
                showConfirmButton: false,
                timerProgressBar: true,
                toast: true,
                position: 'top-end',
            })
        }
    }

    const renameFile = (file) => {
        const timestamp = Date.now();
        const ext = file.name.split('.').pop();
        const base = file.name.substring(0, file.name.lastIndexOf('.')).replace(/\s+/g, '_');
        return new File([file], `${timestamp}_${base}.${ext}`, { type: file.type });
    }

    const uploadImage = async (formData) => {
        try {
            const response = (await axios.post(`${apiURL}/upload-images/user`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })).data;
            return response;
        }
        catch (error) {
            console.log(error);
            return null;
        }
    }


    const handleEditProfileSubmit = async (values) => {
        console.log(values);
        Swal.fire({
            title: 'Mengubah profil...',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        let renamedFileName = '';
        const oldImageName = userData.image;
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

            // 2. Simpan data ke Database
            const jsonData = {
                name: values.name,
                phone_number: values.phone_number,
                address: values.address,
                image: renamedFileName !== '' ? renamedFileName : oldImageName
            };

            const response = (await axios.patch(`${apiURL}/users/update/by-id/${userData.uuid}`, jsonData)).data;

            if (response.success) {
                if (renamedFileName !== '' && oldImageName !== '') {
                    await axios.delete(`${apiURL}/upload-images/user/${oldImageName}`);
                }
                Swal.close();
                Swal.fire({
                    title: 'Berhasil',
                    text: response.message,
                    icon: 'success',
                    confirmButtonText: 'OK',
                }).then(() => {
                    window.location.reload();
                })
            }
            else
            {
                if (renamedFileName !== '') {
                    await axios.delete(`${apiURL}/upload-images/user/${renamedFileName}`);
                }
                Swal.close();
                Swal.fire({
                    title: 'Gagal',
                    text: response.message,
                    icon: 'error',
                    timer: 3000,
                    showConfirmButton: false,
                    timerProgressBar: true,
                    toast: true,
                    position: 'top-end',
                });
            }
        } catch (error) {
            Swal.close();
            console.log(error);
            Swal.fire({
                title: 'Gagal',
                text: 'Terjadi kesalahan saat mengubah profil.',
                icon: 'error',
                timer: 3000,
                showConfirmButton: false,
                timerProgressBar: true,
                toast: true,
                position: 'top-end',
            });
        }
    }


    return (
        <div className="bg-gradient-to-b from-gray-50 to-white min-h-screen pt-12 pb-10">
            <div className="bg-white rounded-lg shadow-md overflow-hidden transform transition-all border border-pink-800">
                {/* Header dengan warna pink */}
                <div className="bg-pink-800 px-5 py-4 text-white">
                    <div className="flex items-center justify-between">
                        <h1 className="text-xl font-semibold tracking-tight">Profil Saya</h1>
                        {!isEditing && !showPasswordChange && (
                            <button
                                onClick={() => setIsEditing(true)}
                                className="px-3 py-1 bg-white text-pink-800 rounded-full hover:bg-gray-100 transition-colors duration-300 flex items-center shadow-sm text-sm font-medium cursor-pointer"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                </svg>
                                Edit Profil
                            </button>
                        )}
                    </div>
                </div>

                {/* Konten profil */}
                <div className='p-5'>
                    {showPasswordChange ? (
                        <UbahPasswordForm initialValues={changePasswordInitialValues} validationSchema={changePasswordValidationSchema} onSubmit={handleChangePasswordSubmit} setShowForm={setShowPasswordChange} />
                    ) : isEditing ? (
                        <EditUserProfilForm initialValues={editProfileInitialValues} validationSchema={editProfileValidationSchema} onSubmit={handleEditProfileSubmit} setShowForm={setIsEditing} userData={userData} />
                    ) : (
                        /* Informasi Profil */
                        <div className="space-y-6 animate-fadeIn">
                            <div className='flex flex-col md:flex-row items-start mb-6 gap-5'>
                                {/* Foto Profil (icon font awesome) */}
                                <div className="flex-shrink-0">
                                    <div className="w-20 h-20 rounded-full bg-pink-100 mb-2 shadow-sm border border-gray-200 overflow-hidden flex items-center justify-center">
                                        {userData.image ? (
                                            <img src={userImagesURL + '/' + userData.image} alt="Profile" className="w-20 h-20 object-cover rounded-full" />
                                        ) : (
                                            <i className="fas fa-user text-pink-600 text-5xl"></i>
                                        )}
                                    </div>
                                </div>
                                <div className='flex-grow'>
                                    <h2 className="text-xl font-semibold text-gray-800 mb-2">
                                        {userData.name}
                                    </h2>
                                    {/* Informasi Kontak (hanya sekali) */}
                                    <div className="space-y-3">
                                        {/* Email */}
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0 h-7 w-7 rounded-full bg-pink-100 flex items-center justify-center mr-2">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-pink-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                                </svg>
                                            </div>
                                            <span className="text-sm text-gray-700">{userData.email}</span>
                                        </div>
                                        {/* Nomor Telepon */}
                                        <div className="flex items-center">
                                            <div className='flex-shrink-0 h-7 w-7 rounded-full bg-pink-100 flex items-center justify-center mr-2'>
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-pink-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                                </svg>
                                            </div>
                                            <span className="text-sm text-gray-700">{userData.phone_number}</span>
                                        </div>
                                        {/* Alamat */}
                                        <div className="flex items-start">
                                            {/* Ikon Lokasi */}
                                            <div className="flex-shrink-0 h-7 w-7 rounded-full bg-pink-100 flex items-center justify-center mr-2 mt-0.5">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-pink-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                </svg>
                                            </div>

                                            {/* Alamat Detail */}
                                            <div className="flex flex-col space-y-0.5 text-sm text-gray-700">
                                                <span>Provinsi: {userAddress.province || '-'}</span>
                                                <span>Kabupaten/Kota: {userAddress.city || '-'}</span>
                                                <span>Kecamatan: {userAddress.district || '-'}</span>
                                                <span>Desa/Kelurahan: {userAddress.subdistrict || '-'}</span>
                                                <span>Kode Pos: {userAddress.postal_code || '-'}</span>
                                                <span>Lainnya: {userAddress.specific_address || '-'}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Divider */}
                            <div className="border-t border-gray-200 my-6"></div>

                            {/* Security */}
                            <div>
                                <h3 className="text-lg font-semibold text-gray-700 mb-3">Keamanan Akun</h3>
                                <div className="bg-gray-50 rounded-lg p-4 border border-pink-800">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-3">
                                            <div className="p-2 rounded-full bg-pink-100">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-pink-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                                </svg>
                                            </div>
                                            <div>
                                                <h4 className="font-medium text-gray-800">Kata Sandi</h4>
                                                <p className="text-sm text-gray-500">Ubah kata sandi akun Anda</p>
                                            </div>
                                        </div>
                                        <button
                                            className="px-3 py-1.5 bg-white text-pink-700 text-sm rounded-lg border border-pink-200 hover:bg-pink-50 transition-colors duration-300 shadow-sm cursor-pointer"
                                            onClick={() => setShowPasswordChange(true)}
                                        >
                                            Ubah Kata Sandi
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Additional info or settings could go here */}
                            <div className="mt-8 pt-6 border-t border-gray-200">
                                <p className="text-sm text-gray-500">
                                    <span className="font-medium">Catatan:</span> Perubahan data profil akan mempengaruhi seluruh pengaturan akun Anda.
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-5 py-4 bg-pink-800 border-t border-gray-100">
                    <div className="flex justify-between items-center">
                        <a href="/" className="text-white transition-colors text-sm font-medium flex items-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            Kembali ke Beranda
                        </a>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Profil
