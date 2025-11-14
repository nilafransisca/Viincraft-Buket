import React from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';
import Swal from 'sweetalert2';
import AuthCheckUser from '../../components/AuthCheckUser';

function Register() {
    const logo = `/assets/images/logovin.png`;
    const apiURL = import.meta.env.VITE_API_URL;

    const initialValues = {
        name: '',
        email: '',
        phone: '',
        password: '',
        re_password: '',
    };

    const validationSchema = Yup.object({
        name: Yup.string().required('Nama harus diisi'),
        email: Yup.string().email('Email tidak valid').required('Email harus diisi'),
        phone: Yup.string()
            .matches(/^(?:\+62|0)8[1-9][0-9]{6,9}$/, 'Nomor HP Indonesia tidak valid')
            .required('Nomor HP wajib diisi'),
        password: Yup.string().min(6, 'Minimal 6 karakter').required('Password wajib diisi'),
        re_password: Yup.string()
            .oneOf([Yup.ref('password'), null], 'Password tidak cocok')
            .required('Ulangi password wajib diisi'),
    });

    const onSubmit = (e) => {
        Swal.fire({
            title: 'Mengirim data...',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        try {
            axios.post(`${apiURL}/users/create-account`, {
                name: e.name,
                email: e.email,
                phone_number: e.phone,
                password: e.password
            }).then((res) => {
                const data = res.data;
                Swal.close(); // tutup loading
                if (data.success) {
                    Swal.fire({
                        title: 'Berhasil',
                        text: data.message,
                        icon: 'success',
                        confirmButtonText: 'Cek Email',
                    }).then((result) => {
                        if (result.isConfirmed) {
                            window.open('https://mail.google.com/');
                        }
                    })
                }
                else
                {
                    Swal.fire({
                        title: 'Gagal',
                        text: data.message,
                        icon: 'error',
                        timer: 3000,
                        showConfirmButton: false,
                        timerProgressBar: true,
                        toast: true,
                        position: 'top-end',
                    })
                }
            });
        } catch (error) {
            Swal.close(); // tutup loading
            Swal.fire({
                title: 'Gagal',
                text: 'Gagal membuat akun.',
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
        <Formik
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={onSubmit}
        >
            <div className="flex justify-center items-center min-h-screen bg-gray-100 p-6">
                <AuthCheckUser />
                <div className="flex flex-col md:flex-row w-full max-w-4xl bg-white shadow-lg rounded-lg overflow-hidden">
                    {/* Form Section */}
                    <div className="w-full md:w-1/2 flex flex-col justify-center items-center p-8">
                        <h2 className="text-2xl font-semibold mb-6">Selamat Datang</h2>
                        <Form className="w-full max-w-sm">
                            <ErrorMessage name="name" component="div" className="text-red-500 text-xs mt-1" />
                            <Field type="text" placeholder="Nama" id='name' name="name" className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300" />
                            <ErrorMessage name="email" component="div" className="text-red-500 text-xs mt-1" />
                            <Field type="email" placeholder="Email" id='email' name="email" className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300" />
                            <ErrorMessage name="phone" component="div" className="text-red-500 text-xs mt-1" />
                            <Field type="text" placeholder="No. Hp" id='phone' name="phone" className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300" />
                            <ErrorMessage name="password" component="div" className="text-red-500 text-xs mt-1" />
                            <Field type="password" placeholder="Password" id="password" name="password" className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300" />
                            <ErrorMessage name="re_password" component="div" className="text-red-500 text-xs mt-1" />
                            <Field type="password" placeholder="Ulangi Password" id="re_password" name="re_password" className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300" />
                            <button className="w-full bg-[#6D253C] text-white p-3 rounded-lg flex justify-center items-center gap-2 hover:bg-[#581C2B] cursor-pointer" type='submit'>Buat Akun →</button>
                        </Form>
                        <p className="mt-4 text-gray-600">
                            Sudah punya akun?{" "}
                            <a href="/auth/login" className="text-[#6D253C] font-semibold">
                                Masuk
                            </a>
                        </p>
                    </div>
                    {/* Right Section */}
                    <div className="w-full md:w-1/2 bg-[#6D253C] text-white flex flex-col justify-center items-center p-8">
                        <img src={logo} alt="Logo" className="w-32 mb-4" />
                        <h2 className="text-xl font-semibold">Vincraft Bouquet</h2>
                        <p className="mt-2 text-center">Temukan buket kesukaan kamu, hanya di Viincraft Buket!</p>
                    </div>
                </div>
            </div>
        </Formik>
    );
}

export default Register
