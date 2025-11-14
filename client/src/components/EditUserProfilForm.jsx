import axios from 'axios';
import { ErrorMessage, Field, Form, Formik } from 'formik'
import React, { useEffect, useRef, useState } from 'react'
import Loading from './Loading';
import Swal from 'sweetalert2';
import { FaLock, FaPlus } from 'react-icons/fa';

function EditUserProfilForm({
    initialValues,
    validationSchema,
    onSubmit,
    setShowForm,
    userData
}) {
    const apiURL = import.meta.env.VITE_API_URL;
    const userImagesURL = apiURL + '/assets/images/users';
    const [districts, setDistricts] = useState([]);
    const [subdistricts, setSubdistricts] = useState([]);
    const [loading, setLoading] = useState(true);
    const fileInputRef = useRef();
    const [isDragging, setIsDragging] = useState(false);
    const acceptedImageTypes = ['image/png', 'image/jpeg', 'image/jpg'];
    const isFirstRender = useRef(true);


    const getDistrictCode = (addressName) => {
        const selectedDistrict = districts.find((district) => district.name === addressName);
        return selectedDistrict ? selectedDistrict.code : null;
    };

    return (
        <Formik
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={onSubmit}
        >
            {({ values, setFieldValue }) => {
                // District → Subdistrict
                useEffect(() => {
                    if (isFirstRender.current) return;
                    const districtCode = getDistrictCode(values.address.district);

                    if (!values.address.district || !districtCode) {
                        setSubdistricts([]);
                        setFieldValue('address.subdistrict', '');
                        return;
                    }

                    axios.get(`${apiURL}/address-api/subdistricts/${districtCode}`).then((response) => {
                        setSubdistricts(response.data.subdistricts || []);
                        setFieldValue('address.subdistrict', '');
                    });
                }, [values.address.district]);

                // **first render**
                useEffect(() => {
                    (async () => {
                        const districtsRes = await axios.get(`${apiURL}/address-api/get/districts`);
                        const fetchedDistricts = districtsRes.data.districts || [];
                        setDistricts(fetchedDistricts);
                        // District → Subdistricts
                        const matchedDistrict = fetchedDistricts.find((d) => d.name === values.address.district);
                        if (!matchedDistrict) {
                            setLoading(false);
                            setFieldValue('address.district', '');
                            isFirstRender.current = false;
                            return;
                        }
                        setFieldValue('address.district', matchedDistrict.name);

                        const districtCode = matchedDistrict.code;
                        const subdistrictsRes = await axios.get(`${apiURL}/address-api/get/subdistricts/${districtCode}`);
                        const fetchedSubdistricts = subdistrictsRes.data.subdistricts || [];
                        setSubdistricts(fetchedSubdistricts);

                        const matchedSubdistrict = fetchedSubdistricts.find((s) => s.name === values.address.subdistrict);
                        if (!matchedSubdistrict) {
                            setLoading(false);
                            setFieldValue('address.subdistrict', '');
                            isFirstRender.current = false;
                            return;
                        }
                        setFieldValue('address.subdistrict', matchedSubdistrict.name);

                        setLoading(false);
                        isFirstRender.current = false;
                    })();
                }, []);

                if (loading) {
                    return <Loading />
                }
                return (
                    <Form>
                        <div className='animate-fadeIn'>
                            <div className='space-y-5'>
                                {/* Image */}
                                <div className="w-full md:w-1/2 px-3">
                                    <div className='mb-4'>
                                        <label className="block mb-2 font-medium">Tambah Foto</label>
                                        <div
                                            className={`border-dashed border-2 rounded-lg p-4 flex flex-col items-center justify-center h-64 bg-gray-50 transition-colors duration-200 ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-400'
                                                }`}
                                            onDragOver={(e) => {
                                                e.preventDefault();
                                                setIsDragging(true);
                                            }}
                                            onDragLeave={() => {
                                                setIsDragging(false);
                                            }}
                                            onDrop={(e) => {
                                                e.preventDefault();
                                                setIsDragging(false);
                                                const file = e.dataTransfer.files[0];
                                                if (file && acceptedImageTypes.includes(file.type)) {
                                                    setFieldValue('foto', file);
                                                } else {
                                                    Swal.fire({
                                                        icon: 'error',
                                                        title: 'Oops...',
                                                        text: 'Hanya file JPG, JPEG, dan PNG yang diizinkan',
                                                        showConfirmButton: false,
                                                        timer: 1500,
                                                        timerProgressBar: true,
                                                        toast: true,
                                                        position: 'top-end',
                                                    })
                                                }
                                            }}
                                        >
                                            {values.foto ? (
                                                <div className="text-center">
                                                    <img
                                                        src={URL.createObjectURL(values.foto)}
                                                        alt="Preview"
                                                        className="max-h-40 mx-auto mb-2"
                                                    />
                                                    <p>{values.foto.name}</p>
                                                </div>
                                            ) : userData.image ? (
                                                <div className="text-center">
                                                    <img
                                                        src={`${userImagesURL}/${userData.image}`}
                                                        alt="Gambar saat ini"
                                                        className="max-h-40 mx-auto mb-2"
                                                    />
                                                    <p className="text-gray-500 italic text-sm">Gambar saat ini</p>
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
                                                onChange={(e) => {
                                                    const file = e.target.files[0];
                                                    if (file && acceptedImageTypes.includes(file.type)) {
                                                        setFieldValue('foto', file);
                                                    } else {
                                                        e.target.value = null;
                                                        Swal.fire({
                                                            icon: 'error',
                                                            title: 'Oops...',
                                                            text: 'Hanya file JPG, JPEG, dan PNG yang diizinkan',
                                                            showConfirmButton: false,
                                                            timer: 1500,
                                                            timerProgressBar: true,
                                                            toast: true,
                                                            position: 'top-end',
                                                        })
                                                    }
                                                }}
                                            />
                                            <span className="ml-3 text-sm text-gray-500 truncate max-w-[200px]">
                                                {values.foto?.name || 'Tidak ada file dipilih'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                {/* Nama */}
                                <div className='transform transition-all hover:scale-[1.01]'>
                                    <label htmlFor='name' className='block text-sm font-medium text-gray-700 mb-1'> Nama Lengkap <span className='text-pink-800'>*</span></label>
                                    <Field
                                        type='text'
                                        id='name'
                                        name='name'
                                        className='w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-800 text-sm transition-all duration-200'
                                    />
                                    <ErrorMessage className='mt-1 text-xs text-red-700' name='name' component='div' />
                                </div>
                                {/* Email */}
                                <div className='transform transition-all hover:scale-[1.01]'>
                                    <label htmlFor='email' className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'> Email <FaLock /></label>
                                    <Field
                                        type='email'
                                        id='email'
                                        name='email'
                                        className='w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-800 text-sm transition-all duration-200 bg-gray-100 text-gray-500'
                                        disabled
                                    />
                                    <ErrorMessage className='mt-1 text-xs text-red-700' name='email' component='div' />
                                </div>
                                {/* Nomor Telepon */}
                                <div className='transform transition-all hover:scale-[1.01]'>
                                    <label htmlFor='phone_number' className='block text-sm font-medium text-gray-700 mb-1'> Nomor Telepon <span className='text-pink-800'>*</span></label>
                                    <Field
                                        type='text'
                                        id='phone_number'
                                        name='phone_number'
                                        className='w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-800 text-sm transition-all duration-200'
                                    />
                                    <ErrorMessage className='mt-1 text-xs text-red-700' name='phone_number' component='div' />
                                </div>
                                {/* Alamat */}
                                <div className="space-y-4 mt-6">
                                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Alamat Lengkap</h4>

                                    <div className="space-y-3 ml-6">
                                        {/* Kecamatan */}
                                        <div>
                                            <label htmlFor="address.district" className="block text-sm font-medium text-gray-700 mb-1">
                                                Kecamatan
                                            </label>
                                            <Field as="select"
                                                name="address.district"
                                                className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-pink-800 text-sm"
                                                disabled={!districts.length}
                                            >
                                                <option value="">Pilih Kecamatan</option>
                                                {districts.map((dist, index) => (
                                                    <option key={index} value={dist.name}>{dist.name}</option>
                                                ))}
                                            </Field>
                                            <ErrorMessage name="address.district" component="p" className="text-xs text-red-700 mt-1" />
                                        </div>

                                        {/* Desa/Kelurahan */}
                                        <div>
                                            <label htmlFor="address.subdistrict" className="block text-sm font-medium text-gray-700 mb-1">
                                                Desa/Kelurahan
                                            </label>
                                            <Field as="select"
                                                name="address.subdistrict"
                                                className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-pink-800 text-sm"
                                                disabled={!subdistricts.length}
                                            >
                                                <option value="">Pilih Desa/Kelurahan</option>
                                                {subdistricts.map((sub, index) => (
                                                    <option key={index} value={sub.name}>{sub.name}</option>
                                                ))}
                                            </Field>
                                            <ErrorMessage name="address.subdistrict" component="p" className="text-xs text-red-700 mt-1" />
                                        </div>

                                        {/* Alamat Spesifik */}
                                        <div>
                                            <label htmlFor="address.specific_address" className="block text-sm font-medium text-gray-700 mb-1">
                                                Alamat Spesifik
                                            </label>
                                            <Field
                                                as="textarea"
                                                rows={3}
                                                name="address.specific_address"
                                                className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-pink-800 text-sm"
                                            />
                                            <ErrorMessage name="address.specific_address" component="p" className="text-xs text-red-700 mt-1" />
                                        </div>

                                    </div>
                                </div>

                                {/* Submit */}
                                <div className='flex justify-end space-x-3 pt-5'>
                                    <button className="px-4 py-2 text-gray-700 rounded-lg text-sm border border-pink-800 cursor-pointer"
                                        onClick={() => setShowForm(false)}>
                                        Batal
                                    </button>
                                    <button type='submit' className="px-4 py-2 bg-pink-800 text-white rounded-lg transition-all duration-300 shadow-sm text-sm cursor-pointer">
                                        Simpan Perubahan
                                    </button>
                                </div>
                            </div>
                        </div>
                    </Form>
                )
            }}
        </Formik>
    )
}

export default EditUserProfilForm
