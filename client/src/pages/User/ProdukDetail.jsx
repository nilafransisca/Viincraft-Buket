import React, { useEffect, useState } from 'react'
import NavbarUser from '../../components/NavbarUser'
import { useParams } from 'react-router-dom';
import axios from 'axios';
import Loading from '../../components/Loading';
import SidebarUser from '../../components/SidebarUser';
import Swal from 'sweetalert2';

function ProdukDetail() {
    const { category, id } = useParams();
    const apiURL = import.meta.env.VITE_API_URL;
    const productPlaceholderImage = import.meta.env.VITE_PRODUCT_PLACEHOLDER_IMAGE;
    const productImagesURL = apiURL + '/assets/images/products';
    const [categories, setCategories] = useState([]);
    const [product, setProduct] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [refresh, setRefresh] = useState(false);
    const [loginData, setLoginData] = useState({});


    useEffect(() => {
        async function fetchData() {
            const categoriesRes = (await axios.get(`${apiURL}/categories/get/all`)).data;

            if (categoriesRes.success) {
                setCategories(categoriesRes.categories);
            }

            const productRes = (await axios.get(`${apiURL}/products/get/by-id/${id}`)).data;

            if (productRes.success) {
                setProduct(productRes.product);
            }

            const token = localStorage.getItem('token');
            if (token) {
                const tokenRes = (await axios.get(`${apiURL}/users/verify/token`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                })).data;

                if (tokenRes.success) {
                    setLoginData(tokenRes);
                }
            }

            setIsLoading(false);
        }

        fetchData();

    }, [category, id]);


    const jsonParse = (str) => {
        try {
            return JSON.parse(str);
        } catch (error) {
            return str;
        }
    };


    if (isLoading) {
        return <Loading />
    }

    const handleTambahKeKeranjang = async () => {
        if (!loginData?.success) 
        {
            Swal.fire({
                icon: 'error',
                title: 'Gagal',
                text: 'Silahkan login terlebih dahulu',
                timer: 3000,
                showConfirmButton: false,
                timerProgressBar: true,
                toast: true,
                position: 'top-end',
            })

            return;
        }

        Swal.fire({
            title: 'Mengirim data...',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        try {
            const response = (await axios.post(`${apiURL}/carts/add-to-cart`, {
                user_id: loginData.id,
                product_id: id
            })).data;
            Swal.close();
            if (response.success) {
                setRefresh(!refresh);
                Swal.fire({
                    icon: 'success',
                    title: 'Berhasil',
                    text: response.message,
                    timer: 3000,
                    showConfirmButton: false,
                    timerProgressBar: true,
                    toast: true,
                    position: 'top',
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


    const formatRupiah = (number) => {
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(number);
    };

    return (
        <div className='min-h-screen bg-gray-50 flex flex-col w-full'>
            <NavbarUser categories={categories} refresh={refresh} />

            <div className="flex-grow flex w-full">
                <div className="mx-auto py-8 w-full">
                    <div className="flex w-full">
                        {/* Sidebar */}
                        <SidebarUser categories={categories} activeCategory={category} />

                        {/* Main Content */}
                        <div className="ml-64 flex flex-col items-center w-full pt-16">
                            {/* Detail Produk */}
                            {product ? (
                                <div className="bg-white rounded-lg p-6 shadow-sm mx-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        {/* Gambar Produk */}
                                        <div>
                                            <img
                                                src={`${productImagesURL}/${product.image || productPlaceholderImage}`}
                                                alt={product.name}
                                                className="w-full h-auto rounded-lg"
                                            />
                                        </div>

                                        {/* Informasi Produk */}
                                        <div>
                                            <h1 className="text-2xl font-bold text-gray-800">{product.name}</h1>
                                            <p className="text-xl text-pink-800 font-semibold mt-2">
                                                {formatRupiah(product.price)}
                                            </p>

                                            {/* Deskripsi dan detail lainnya */}
                                            <div className="mt-4">
                                                <h3 className="font-semibold text-gray-700">Deskripsi</h3>
                                                <p className="text-gray-600 mt-2">{product.description || "Tidak ada deskripsi tersedia."}</p>
                                            </div>

                                            {/* Spesifikasi */}
                                            <div className="mt-4">
                                                <h3 className="font-semibold text-gray-700">Spesifikasi</h3>
                                                <ul className="list-disc list-inside text-gray-600 mt-2">
                                                    {product.specification && jsonParse(product.specification).array.map((spec, index) => (
                                                        <li key={index}>{spec}</li>
                                                    ))}
                                                </ul>
                                                {!product.specification && <p className="text-gray-600 mt-2">Tidak ada spesifikasi tersedia.</p>}
                                            </div>

                                            <div className="mt-8">
                                                <button className="w-full py-3 bg-pink-800 text-white rounded-lg hover:bg-pink-900 transition-colors cursor-pointer"
                                                onClick={() => handleTambahKeKeranjang()}>
                                                    Tambah ke Keranjang
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-white rounded-lg p-6 shadow-sm mx-4">
                                    <p className="text-gray-600 text-center">Produk tidak ditemukan.</p>
                                </div>
                            )}

                        </div>

                    </div>
                </div>
            </div>

        </div>
    )
}

export default ProdukDetail
