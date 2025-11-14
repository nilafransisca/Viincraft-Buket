import React from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import Swal from 'sweetalert2';
import axios from 'axios';
import AuthCheckUser from '../../components/AuthCheckUser';

function Login() {
    const logo = `/assets/images/logovin.png`;
    const apiURL = import.meta.env.VITE_API_URL;

    const initialValues = {
        email: '',
        password: '',
    };

    const validationSchema = Yup.object({
        email: Yup.string().email('Email tidak valid').required('Email harus diisi'),
        password: Yup.string().required('Password harus diisi'),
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
            axios.post(`${apiURL}/users/login`, {
                email: e.email,
                password: e.password
            }).then((res) => {
                Swal.close();
                const data = res.data;
                if (data.success) {
                    Swal.fire({
                        title: 'Berhasil',
                        text: data.message,
                        icon: 'success',
                        confirmButtonText: 'Beranda',
                    }).then(() => {
                        localStorage.setItem('token', data.token);
                        window.location.href = '/';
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
            })
        } catch (error) {
            Swal.close();
            Swal.fire({
                title: 'Gagal',
                text: 'Gagal mengirim data.',
                icon: 'error',
                timer: 3000,
                showConfirmButton: false,
                timerProgressBar: true,
                toast: true,
                position: 'top-end',
            })
            console.error(error);
        }
    };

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
                        <h2 className="text-2xl font-semibold mb-6">Masuk</h2>
                        <Form className="w-full max-w-sm">
                            <ErrorMessage name="email" component="div" className="text-red-600 mb-2" />
                            <Field
                                type="email"
                                placeholder="Email" id="email" name="email"
                                className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300"
                            />
                            <ErrorMessage name="password" component="div" className="text-red-600 mb-2" />
                            <Field
                                type="password"
                                placeholder="Password" id="password" name="password"
                                className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300"
                            />
                            <button className="w-full bg-[#6D253C] text-white p-3 rounded-lg flex justify-center items-center gap-2 hover:bg-[#581C2B] cursor-pointer" type='submit'>
                                Masuk →
                            </button>
                        </Form>
                        <p className="mt-4 text-gray-600">
                            Belum punya akun? <a href="/auth/register" className="text-[#6D253C] font-semibold">Daftar</a>
                        </p>
                        <p className="mt-4 text-gray-600">
                            Ingin melihat tanpa login? <a href="/" className="text-[#6D253C] font-semibold">Klik disini</a>
                        </p>
                    </div>
                    {/* Right Section */}
                    <div className="w-full md:w-1/2 bg-[#6D253C] text-white flex flex-col justify-center items-center p-8">
                        <img src={logo} alt="Logo" className="w-32 mb-4" />
                        <h2 className="text-xl font-semibold">Vincraft Bouquet</h2>
                        <p className="mt-2 text-center">Temukan informasi kuliner lokal dengan tepat & akurat.</p>
                    </div>
                </div>
            </div>
        </Formik>
    );
}

export default Login
