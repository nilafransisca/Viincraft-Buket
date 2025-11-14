import React, { useEffect, useState } from 'react'
import { DropdownMenu } from 'radix-ui'
import axios from 'axios';
import Swal from 'sweetalert2';

function UserCart({ refresh = null, userID, setOpenCheckoutForm, setCartsNavbar }) {
    const apiURL = import.meta.env.VITE_API_URL;
    const productPlaceholderImage = import.meta.env.VITE_PRODUCT_PLACEHOLDER_IMAGE;
    const productImagesURL = apiURL + '/assets/images/products';
    const [carts, setCarts] = useState([]);
    const [selfRefresh, setSelfRefresh] = useState(false);

    useEffect(() => {
        async function fetchData() {
            const cartsRes = (await axios.get(`${apiURL}/carts/get/by-user-id/${userID}`)).data;

            if (cartsRes.success) {
                setCarts(cartsRes.carts);
            }
        }

        fetchData();
    }, [refresh, selfRefresh]);

    const formatRupiah = (number) => {
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(number);
    };

    const getTotalPrice = () => {
        if (carts.length === 0) {
            return 0;
        }

        return carts.reduce((total, cart) => total + cart.sub_price, 0);
    }

    const addQuantity = async (productID) => {
        Swal.fire({
            title: 'Mengirim data...',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        })
        try {
            const response = (await axios.post(`${apiURL}/carts/add-to-cart`, {
                user_id: userID,
                product_id: productID
            })).data;
            Swal.close();

            if (response.success) {
                setSelfRefresh(!selfRefresh);
                Swal.fire({
                    title: 'Berhasil',
                    text: response.message,
                    icon: 'success',
                    timer: 3000,
                    showConfirmButton: false,
                    timerProgressBar: true,
                    toast: true,
                    position: 'top',
                })
            }
            else {
                Swal.fire({
                    title: 'Gagal',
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
            Swal.close();
            Swal.fire({
                title: 'Gagal',
                text: 'Terjadi kesalahan',
                icon: 'error',
                timer: 3000,
                showConfirmButton: false,
                timerProgressBar: true,
                toast: true,
                position: 'top-end',
            })
        }
    }

    const removeQuantity = async (productID) => {
        Swal.fire({
            title: 'Mengirim data...',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        })

        try {
            const response = (await axios.post(`${apiURL}/carts/remove-from-cart`, {
                user_id: userID,
                product_id: productID
            })).data;

            Swal.close();
            if (response.success) {
                setSelfRefresh(!selfRefresh);
                Swal.fire({
                    title: 'Berhasil',
                    text: response.message,
                    icon: 'success',
                    timer: 3000,
                    showConfirmButton: false,
                    timerProgressBar: true,
                    toast: true,
                    position: 'top',
                })
            }
            else {
                Swal.fire({
                    title: 'Gagal',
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
            Swal.close();
            Swal.fire({
                title: 'Gagal',
                text: 'Terjadi kesalahan',
                icon: 'error',
                timer: 3000,
                showConfirmButton: false,
                timerProgressBar: true,
                toast: true,
                position: 'top-end',
            })
        }
    }

    const destroyCart = async (productID) => {
        Swal.fire({
            title: 'Mengirim data...',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        })

        try {
            const response = (await axios.delete(`${apiURL}/carts/delete-from-cart`, {
                data: {
                    user_id: userID,
                    product_id: productID
                }
            }))

            Swal.close();
            if (response.data.success) {
                setSelfRefresh(!selfRefresh);
                Swal.fire({
                    title: 'Berhasil',
                    text: response.data.message,
                    icon: 'success',
                    timer: 3000,
                    showConfirmButton: false,
                    timerProgressBar: true,
                    toast: true,
                    position: 'top',
                })
            }
            else {
                Swal.fire({
                    title: 'Gagal',
                    text: response.data.message,
                    icon: 'error',
                    timer: 3000,
                    showConfirmButton: false,
                    timerProgressBar: true,
                    toast: true,
                    position: 'top-end',
                })
            }
        } catch (error) {
            Swal.close();
            Swal.fire({
                title: 'Gagal',
                text: 'Terjadi kesalahan',
                icon: 'error',
                timer: 3000,
                showConfirmButton: false,
                timerProgressBar: true,
                toast: true,
                position: 'top-end',
            })
        }
    }

    const handleCheckoutButton = () => {
        setCartsNavbar(carts);
        setOpenCheckoutForm(true)
    }

    return (
        <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
                {/* Cart Icon */}
                <button className="p-2 hover:bg-gray-100 rounded-full text-gray-600 cursor-pointer data-[state=open]:bg-pink-100 data-[state=open]:text-pink-500">
                    <i className="fas fa-shopping-cart text-xl"></i>
                </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
                <DropdownMenu.Content className='bg-white rounded-lg w-screen max-w-sm p-6 shadow-lg z-50'>
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-bold text-gray-800 mb-2">Keranjang Belanja</h2>
                        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-pink-100 text-pink-500 mb-4 translate-y-1">
                            <i className="fas fa-shopping-cart text-xl"></i>
                        </div>
                    </div>
                    <DropdownMenu.Separator className='border-t border-gray-200 mb-2' />
                    {carts.length > 0 ? (
                        <>
                            {carts.map((cart, index) => (
                                <DropdownMenu.Item key={index} asChild
                                    onSelect={(e) => e.preventDefault()}>
                                    <div className='max-h-64 overflow-y-auto my-4 hover:bg-gray-100'>
                                        <div className='flex justify-between items-center p-2 border-b'>
                                            <div className='flex items-center'>
                                                <img src={`${productImagesURL}/${cart.product.image || productPlaceholderImage}`} alt='product' className='w-12 h-12 object-cover rounded-md mr-3' />
                                                <div className='text-left'>
                                                    <h3 className='font-medium text-sm'>{cart.product.name}</h3>
                                                    <p className='text-pink-800 text-sm'>
                                                        {formatRupiah(cart.sub_price)}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className='flex items-center'>
                                                <button className="w-6 h-6 rounded-full bg-pink-100 flex items-center justify-center text-pink-800 cursor-pointer"
                                                    onClick={() => removeQuantity(cart.product_id)}>
                                                    <i className="fas fa-minus text-xs"></i>
                                                </button>
                                                <span className="mx-2 text-sm">{cart.quantity}</span>
                                                <button
                                                    className="w-6 h-6 rounded-full bg-pink-100 flex items-center justify-center text-pink-800 cursor-pointer"
                                                    onClick={() => addQuantity(cart.product_id)}
                                                >
                                                    <i className="fas fa-plus text-xs"></i>
                                                </button>
                                                <button
                                                    className="ml-3 text-red-500 cursor-pointer"
                                                    onClick={() => destroyCart(cart.product_id)}
                                                >
                                                    <i className="fas fa-trash-alt"></i>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </DropdownMenu.Item>
                            ))}
                        </>
                    ) : (
                        <p className="text-gray-600 mb-4">Keranjang belanja Anda masih kosong.</p>
                    )}

                    {carts.length > 0 && (
                        <div className="my-4 border-t pt-4">
                            <div className="flex justify-between mb-4">
                                <span className="font-semibold">Total:</span>
                                <span className="font-semibold text-pink-800">{formatRupiah(getTotalPrice())}</span>
                            </div>
                            <DropdownMenu.Item asChild>
                                <button className="w-full py-2 bg-pink-800 text-white rounded-lg hover:bg-pink-900 transition-colors cursor-pointer" onClick={handleCheckoutButton}>
                                    Checkout
                                </button>
                            </DropdownMenu.Item>
                        </div>
                    )}
                </DropdownMenu.Content>
            </DropdownMenu.Portal>
        </DropdownMenu.Root>
    )
}

export default UserCart
