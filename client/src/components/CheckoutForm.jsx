import { Dialog } from 'radix-ui'
import React, { useEffect, useRef, useState } from 'react'
import { Formik, Form, Field, ErrorMessage } from 'formik'
import * as Yup from 'yup'
import axios from 'axios';
import Swal from 'sweetalert2';

function CheckoutForm({ open, onOpenChange, carts, userID }) {
    const apiURL = import.meta.env.VITE_API_URL;
    const productPlaceholderImage = import.meta.env.VITE_PRODUCT_PLACEHOLDER_IMAGE;
    const productImagesURL = apiURL + '/assets/images/products';
    const [userData, setUserData] = useState({});
    const [districts, setDistricts] = useState([]);
    const [subdistricts, setSubdistricts] = useState([]);
    const isFirstRender = useRef(true);

    const initialValues = {
        recipient_name: '',
        recipient_phone_number: '',
        shipping_address: {
            district: '',
            subdistrict: '',
            specific_address: '',
        },
        notes: '',
    };

    const validationSchema = Yup.object().shape({
        recipient_name: Yup.string().required('Nama penerima harus diisi'),
        recipient_phone_number: Yup.string().required('Nomor telepon penerima harus diisi'),
        shipping_address: Yup.object().shape({
            district: Yup.string().required('Kecamatan harus diisi'),
            subdistrict: Yup.string().required('Kelurahan harus diisi'),
            specific_address: Yup.string().required('Alamat harus diisi'),
        }),
    });

    const formatRupiah = (number) => {
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(number);
    };

    const getTotalPrice = () => {
        if (carts.length === 0) {
            return 0;
        }

        return carts.reduce((total, cart) => total + cart.sub_price, 0);
    }

    const onSubmit = async (values, { isSubmitting }) => {
        isSubmitting = true;
        console.log(values);
        Swal.fire({
            title: 'Mengirim data...',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        try {
            const jsonData = {
                recipient_name: values.recipient_name,
                recipient_phone_number: values.recipient_phone_number,
                shipping_address: values.shipping_address,
                notes: values.notes,
                user_id: userData.uuid,
                total_price: getTotalPrice(),
                order_status: 'Menunggu Konfirmasi Admin'
            };


            const response = (await axios.post(`${apiURL}/orders/create-order`, jsonData)).data;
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
            } else {
                Swal.fire({
                    title: 'Gagal!',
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
            Swal.fire({
                title: 'Gagal!',
                text: 'Terjadi kesalahan saat mengirim data',
                icon: 'error',
                timer: 3000,
                showConfirmButton: false,
                timerProgressBar: true,
                toast: true,
                position: 'top-end',
            })
        } finally {
            isSubmitting = false;
        }
    }

    const setRecipientNameWithUserData = (setFieldValue) => {
        if (userData.name) {
            setFieldValue('recipient_name', userData.name);
        }
    }

    const setRecipientPhoneNumberWithUserData = (setFieldValue) => {
        if (userData.phone_number) {
            setFieldValue('recipient_phone_number', userData.phone_number);
        }
    }

    const setShippingAddressWithUserData = async (setFieldValue) => {
        isFirstRender.current = true;
        const userAddress = JSON.parse(userData.address);

        // Clear semua field dan state terkait
        setFieldValue('shipping_address', {
            district: '',
            subdistrict: '',
            specific_address: userAddress?.specific_address || '',
        });

        setSubdistricts([]);

        if (!userAddress?.district) {
            isFirstRender.current = false;
            return;
        }
        setFieldValue('shipping_address.district', userAddress.district);

        // Fetch SUBDISTRICTS langsung pakai data dari response sebelumnya
        const subdistrictsRes = (await axios.get(`${apiURL}/address-api/get/subdistricts/${getDistrictCode(userAddress.district)}`)).data;
        if (!subdistrictsRes.success) {
            isFirstRender.current = false;
            return;
        }

        const nextSubdistricts = subdistrictsRes.subdistricts;
        setSubdistricts(nextSubdistricts);

        if (!userAddress?.subdistrict) {
            isFirstRender.current = false;
            return;
        }

        setFieldValue('shipping_address.subdistrict', userAddress.subdistrict);

        // ✅ Chain selesai, aktifkan kembali useEffect
        isFirstRender.current = false;
    };


    const getDistrictCode = (districtName) => {
        const selectedDistrict = districts.find((district) => district.name === districtName);
        return selectedDistrict ? selectedDistrict.code : null;
    }


    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <Dialog.Portal>
                <Dialog.Overlay className='fixed inset-0 bg-black/50 z-60' />
                <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg w-full max-w-2xl p-4 max-h-[90vh] overflow-y-auto z-61">
                    <div className='px-6 py-2'>
                        <div className="flex justify-between items-center mb-4">
                            <Dialog.Title className="text-2xl font-bold">Checkout</Dialog.Title>
                            <Dialog.Close asChild>
                                <button className="text-gray-500 hover:text-gray-700 cursor-pointer">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </Dialog.Close>
                        </div>
                        <Dialog.Description className="mb-4 text-gray-600">
                            Silakan lengkapi informasi pengiriman.
                        </Dialog.Description>
                    </div>

                    <div className='grid grid-cols-1 gap-y-4 mb-6 px-6'>
                        {/* Detail Produk */}
                        <div className="md:col-span-2">
                            <h2 className="font-medium text-gray-700 mb-2 border-b pb-1">Detail Produk</h2>
                            <div className="max-h-48 overflow-y-auto my-2">
                                {carts.map((cart, index) => (
                                    <div key={index} className="flex justify-between items-center p-2 border-b">
                                        <div className="flex items-center">
                                            <img src={`${productImagesURL}/${cart.product.image || productPlaceholderImage}`} alt={cart.product.name} className="w-12 h-12 object-cover rounded-md mr-3" />
                                            <div className="text-left">
                                                <h3 className="font-medium text-sm">{cart.product.name}</h3>
                                                <p className="text-pink-800 text-sm">{formatRupiah(cart.product.price)} x {cart.quantity}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-medium text-pink-800">{formatRupiah(cart.sub_price)}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="flex justify-between mt-3 font-medium">
                                <span>Total:</span>
                                <span className="text-pink-800">{formatRupiah(getTotalPrice())}</span>
                            </div>
                        </div>

                        {/* Informasi Pengiriman */}
                        <Formik
                            initialValues={initialValues}
                            validationSchema={validationSchema}
                            onSubmit={onSubmit}>
                            {({ values, setFieldValue, isSubmitting }) => {
                                // District -> Subdistricts
                                useEffect(() => {
                                    if (isFirstRender.current) return;

                                    async function fetchData() {
                                        if (!values.shipping_address.district) {
                                            setSubdistricts([]);
                                            setFieldValue('shipping_address.subdistrict', '');
                                        }
                                        const response = (await axios.get(`${apiURL}/address-api/get/subdistricts/${getDistrictCode(values.shipping_address.district)}`)).data;

                                        if (response.success) {
                                            setSubdistricts(response.subdistricts);
                                            setFieldValue('shipping_address.subdistrict', '');
                                        }
                                        else {
                                            setSubdistricts([]);
                                            setFieldValue('shipping_address.subdistrict', '');
                                        }
                                    }
                                    fetchData();
                                }, [values.shipping_address.district])
                                // Initial User Data
                                useEffect(() => {
                                    (async () => {
                                        try {
                                            // Fetch user data
                                            const userRes = await axios.get(`${apiURL}/users/get/by-id/${userID}`);
                                            const userData = userRes.data.user;

                                            if (!userRes.data.success || !userData) {
                                                isFirstRender.current = false;
                                                return;
                                            }

                                            setUserData(userData);
                                            setFieldValue('recipient_name', userData.name);
                                            setFieldValue('recipient_phone_number', userData.phone_number);

                                            const userAddress = JSON.parse(userData.address) || {};
                                            setFieldValue('shipping_address.specific_address', userAddress.specific_address);

                                            // Fetch Districts
                                            const districtsRes = await axios.get(`${apiURL}/address-api/get/districts`);
                                            const fetchedDistricts = districtsRes.data.districts || [];
                                            setDistricts(fetchedDistricts);

                                            const matchedDistrict = fetchedDistricts.find(d => d.name === userAddress.district);
                                            if (!matchedDistrict) {
                                                setFieldValue('shipping_address.district', '');
                                                isFirstRender.current = false;
                                                return;
                                            }
                                            setFieldValue('shipping_address.district', matchedDistrict.name);

                                            // District → Subdistricts
                                            const districtCode = matchedDistrict.code;
                                            const subdistrictsRes = await axios.get(`${apiURL}/address-api/get/subdistricts/${districtCode}`);
                                            const fetchedSubdistricts = subdistrictsRes.data.subdistricts || [];
                                            setSubdistricts(fetchedSubdistricts);

                                            const matchedSubdistrict = fetchedSubdistricts.find(s => s.name === userAddress.subdistrict);
                                            if (matchedSubdistrict) {
                                                setFieldValue('shipping_address.subdistrict', matchedSubdistrict.name);
                                            } else {
                                                setFieldValue('shipping_address.subdistrict', '');
                                            }

                                        } catch (error) {
                                            console.error("Error during initial address chain:", error);
                                        } finally {
                                            isFirstRender.current = false;
                                        }
                                    })();
                                }, []);
                                return (
                                    <Form>
                                        <div className="md:col-span-2">
                                            <h2 className="font-medium text-gray-700 mb-2 border-b pb-1">Informasi Pengiriman</h2>
                                            <div className='space-y-3'>
                                                {/* Nama Penerima */}
                                                <div className="space-y-1">
                                                    <label htmlFor="recipient_name" className="block text-gray-700 text-sm mb-1">
                                                        Nama Penerima
                                                        <span className="text-pink-800">*</span>
                                                    </label>
                                                    <ErrorMessage name="recipient_name" component="div" className="text-pink-800 text-sm" />

                                                    <div className="flex gap-2">
                                                        <Field
                                                            type="text"
                                                            name="recipient_name"
                                                            id="recipient_name"
                                                            className="w-full px-3 py-2 rounded-lg bg-pink-50 border border-pink-100 focus:outline-none focus:ring-2 focus:ring-pink-300 text-sm"
                                                        />
                                                        <button
                                                            type="button"
                                                            className="whitespace-nowrap px-3 py-2 bg-pink-600 text-white text-sm rounded-lg hover:bg-pink-700 transition-colors cursor-pointer"
                                                            onClick={() => setRecipientNameWithUserData(setFieldValue)}
                                                        >
                                                            Gunakan Nama User
                                                        </button>
                                                    </div>
                                                </div>
                                                {/* Nomer Telepon */}
                                                <div className="space-y-1">
                                                    <label className='block text-gray-700 text-sm mb-1' htmlFor='recipient_phone_number'>
                                                        Nomor Telepon <span className="text-pink-800">*</span>
                                                    </label>
                                                    <ErrorMessage name="recipient_phone_number" component="div" className="text-pink-800 text-sm" />
                                                    <div className='flex gap-2'>
                                                        <Field
                                                            type='text'
                                                            id='recipient_phone_number'
                                                            name='recipient_phone_number'
                                                            className='w-full px-3 py-2 rounded-lg bg-pink-50 border border-pink-100 focus:outline-none focus:ring-2 focus:ring-pink-300 text-sm'
                                                        />
                                                        <button
                                                            type="button"
                                                            className="whitespace-nowrap px-3 py-2 bg-pink-600 text-white text-sm rounded-lg hover:bg-pink-700 transition-colors cursor-pointer"
                                                            onClick={() => setRecipientPhoneNumberWithUserData(setFieldValue)}
                                                        >
                                                            Gunakan No. Hp User
                                                        </button>
                                                    </div>

                                                </div>
                                                {/* Alamat */}
                                                <div className="space-y-1">
                                                    <h4 className='block text-gray-700 text-sm mb-1'>Alamat Pengiriman</h4>
                                                    <div className='ml-2'>
                                                        {/* Kecamatan */}
                                                        <div>
                                                            <label className='block text-gray-700 text-sm mb-1' htmlFor='shipping_address.district'>Kecamatan <span className="text-pink-800">*</span></label>
                                                            <ErrorMessage name="shipping_address.district" component="div" className="text-pink-800 text-sm" />
                                                            <Field
                                                                as="select"
                                                                id="shipping_address.district"
                                                                name="shipping_address.district"
                                                                className="w-full px-3 py-2 rounded-lg bg-pink-50 border border-pink-100 focus:outline-none focus:ring-2 focus:ring-pink-300 text-sm"
                                                                disabled={districts.length === 0}
                                                            >
                                                                <option value="">Pilih Kecamatan</option>
                                                                {districts.map(district => (
                                                                    <option key={district.code} value={district.name}>
                                                                        {district.name}
                                                                    </option>
                                                                ))}
                                                            </Field>
                                                        </div>
                                                        {/* Desa */}
                                                        <div>
                                                            <label className='block text-gray-700 text-sm mb-1' htmlFor='shipping_address.subdistrict'>Desa/Kelurahan <span className="text-pink-800">*</span></label>
                                                            <ErrorMessage name="shipping_address.subdistrict" component="div" className="text-pink-800 text-sm" />
                                                            <Field
                                                                as="select"
                                                                id="shipping_address.subdistrict"
                                                                name="shipping_address.subdistrict"
                                                                className="w-full px-3 py-2 rounded-lg bg-pink-50 border border-pink-100 focus:outline-none focus:ring-2 focus:ring-pink-300 text-sm"
                                                                disabled={subdistricts.length === 0}
                                                            >
                                                                <option value="">Pilih Desa/Kelurahan</option>
                                                                {subdistricts.map(subdistrict => (
                                                                    <option key={subdistrict.code} value={subdistrict.name}>
                                                                        {subdistrict.name}
                                                                    </option>
                                                                ))}
                                                            </Field>
                                                        </div>
                                                        {/* Alamat Spesifik */}
                                                        <div>
                                                            <label className='block text-gray-700 text-sm mb-1' htmlFor='shipping_address.specific_address'>Alamat Spesifik <span className="text-pink-800">*</span></label>
                                                            <ErrorMessage name="shipping_address.specific_address" component="div" className="text-pink-800 text-sm" />
                                                            <Field
                                                                as='textarea'
                                                                rows='3'
                                                                id="shipping_address.specific_address"
                                                                name="shipping_address.specific_address"
                                                                className="w-full px-3 py-2 rounded-lg bg-pink-50 border border-pink-100 focus:outline-none focus:ring-2 focus:ring-pink-300 text-sm"
                                                            />
                                                        </div>
                                                        <button type="button"
                                                            className="whitespace-nowrap px-3 py-2 bg-pink-600 text-white text-sm rounded-lg hover:bg-pink-700 transition-colors cursor-pointer"
                                                            onClick={() => setShippingAddressWithUserData(setFieldValue)}>
                                                            Gunakan Alamat User
                                                        </button>
                                                    </div>
                                                </div>
                                                {/* Notes */}
                                                <div className='space-y-1'>
                                                    <Field
                                                        as='textarea'
                                                        rows='3'
                                                        id="notes"
                                                        name="notes"
                                                        className="w-full px-3 py-2 rounded-lg bg-pink-50 border border-pink-100 focus:outline-none focus:ring-2 focus:ring-pink-300 text-sm"
                                                        placeholder="Catatan Tambahan(Opsional)"
                                                    />
                                                </div>
                                                {/* Submit */}
                                                <div className='flex justify-end space-x-3'>
                                                    <Dialog.Close asChild>
                                                        <button className="whitespace-nowrap px-3 py-2 
                                                            border border-pink-600 text-pink-600 text-sm rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
                                                            Batal
                                                        </button>
                                                    </Dialog.Close>
                                                    <button type='submit' className='whitespace-nowrap px-3 py-2 bg-pink-600 text-white text-sm rounded-lg hover:bg-pink-700 transition-colors cursor-pointer' disabled={isSubmitting}>
                                                        Checkout
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </Form>
                                )
                            }}
                        </Formik>

                    </div>

                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    )
}

export default CheckoutForm
