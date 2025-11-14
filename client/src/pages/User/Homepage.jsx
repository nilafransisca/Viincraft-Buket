import React, { useEffect, useState } from 'react';
import NavbarUser from '../../components/NavbarUser';
import BuketFresh1 from "../../assets/img/buketfresh5.jpg";
import BuketFresh2 from "../../assets/img/buketfresh6.jpg";
import BuketUang1 from "../../assets/img/buketuang1.jpg";
import BuketUang2 from "../../assets/img/buketuang2.jpg";
import BuketSnack1 from "../../assets/img/buketsnack1.jpg";
import BuketSnack2 from "../../assets/img/buketsnack4.jpg";
import FooterUser from '../../components/FooterUser';
import Loading from '../../components/Loading';
import axios from 'axios';

function Homepage() {
    const heroSectionBg = `/assets/images/herosection.png`;
    const logo = `/assets/images/logovin.png`;
    const apiURL = import.meta.env.VITE_API_URL;
    const productImagesURL = apiURL + '/assets/images/products';
    const productPlaceholderImage = import.meta.env.VITE_PRODUCT_PLACEHOLDER_IMAGE;
    const [categories, setCategories] = useState([]);
    const [firstCategory, setFirstCategory] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [topProducts, setTopProducts] = useState([]);

    useEffect(() => {
        async function fetchData() {
            const categoriesRes = (await axios.get(`${apiURL}/categories/get/all`)).data;

            if (categoriesRes.success) {
                setCategories(categoriesRes.categories);
                setFirstCategory(categoriesRes.categories[0].name);
            }

            const topProductsRes = (await axios.get(`${apiURL}/order-items/get/top-products`)).data;

            if (topProductsRes.success) {
                setTopProducts(topProductsRes.data);
            }
            setIsLoading(false);
        }

        fetchData();
    }, []);

    const convertToSlug = (str) => {
        return str.toLowerCase().replace(/ /g, '-');
    };

    if (isLoading) {
        return <Loading />
    }

    return (
        <div>
            <NavbarUser categories={categories} />

            {/* Hero Section */}
            <section className="relative bg-cover bg-center h-screen pt-16" style={{ backgroundImage: `url(${heroSectionBg})` }}>
                <div className="max-w-6xl mx-auto px-4 h-full flex items-center">
                    <div className="md:w-1/2 relative z-10">
                        <h1 className="text-3xl md:text-4xl font-bold text-pink-600 mb-4">Tunjukkan rasa sayangmu dengan buket yang dibuat khusus untuk momen spesial!</h1>
                        <p className="text-gray-700 mb-6">Pesan Sekarang & Ciptakan Momen Tak Terlupakan!</p>
                        <button className="bg-pink-600 text-white px-4 py-2 rounded-md font-medium cursor-pointer" onClick={() => { window.location.href = `/product/${convertToSlug(firstCategory)}` }}>Lihat Produk</button>
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="bg-gray-50 py-8">
                <div className="max-w-6xl mx-auto px-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="flex items-center space-x-4">
                            <div className="flex-shrink-0 text-pink-500">
                                {/* FontAwesome Truck Icon */}
                                <i className="fas fa-truck text-3xl"></i>
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-800">Free Ongkir</h3>
                                <p className="text-sm text-gray-600">Pengiriman gratis untuk area tertentu</p>
                            </div>
                        </div>

                        <div className="flex items-center space-x-4">
                            <div className="flex-shrink-0 text-pink-600">
                                {/* FontAwesome Clock Icon */}
                                <i className="fas fa-clock text-3xl"></i>
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-800">Cepat dan Aman</h3>
                                <p className="text-sm text-gray-600">Proses pembuatan & pengiriman terjamin cepat</p>
                            </div>
                        </div>

                        <div className="flex items-center space-x-4">
                            <div className="flex-shrink-0 text-pink-600">
                                {/* FontAwesome Star Icon */}
                                <i className="fas fa-star text-3xl"></i>
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-800">Kualitas Premium</h3>
                                <p className="text-sm text-gray-600">Menggunakan bahan-bahan terbaik</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Product Recommendations */}
            <section id="products" className="bg-pink-100 py-12">
                <div className="max-w-6xl mx-auto px-4">
                    <h2 className="text-xl font-bold text-gray-800 mb-8 uppercase w-full text-center md:text-left">Rekomendasi Produk</h2>

                    <div className="relative">
                        <div className="flex space-x-4 overflow-x-auto pb-4">
                            {topProducts.map((item, index) => (
                                <div key={index} className="bg-white rounded-lg shadow-md flex-shrink-0 w-40 md:w-48 overflow-hidden">
                                    <div className="relative">
                                        <img src={`${productImagesURL}/${item.product.image || productPlaceholderImage}`} alt={item.product.name} className="w-full h-48 object-cover" />
                                    </div>
                                    <div className="p-3">
                                        <h3 className="font-medium text-gray-800">{item.product.name}</h3>
                                        <div className="mt-2 flex justify-start">
                                            <button className="bg-pink-500 hover:bg-pink-600 text-white py-1 px-3 rounded text-sm transition duration-300 cursor-pointer" onClick={() => { window.location.href = `/product/${convertToSlug(item.product.category.name)}/${item.product_id}`}}>
                                                Detail
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* About Us */}
            <section id="about" className="py-12 bg-white">
                <div className="max-w-6xl mx-auto px-4 flex flex-col-reverse md:flex-row items-center">
                    <div className="md:w-2/3 md:pr-8">
                        <h2 className="text-xl font-bold text-gray-800 mb-4 uppercase">Tentang Kami</h2>
                        <p className="text-gray-700 mb-6">
                            Vincraft Buket adalah usaha lokal dari Banyuwangi yang berdiri sejak tahun 2022, berkomitmen menghadirkan rangkaian buket unik, elegan, dan penuh makna. Setiap buket dirancang dengan perhatian yang detail dan teliti. Untuk
                            memenuhi kebutuhan personal, tujuan utamanya kami menyediakan buket custom yang dapat disesuaikan sesuai selera dan kebutuhan.
                        </p>
                        <a href="/about" className="bg-pink-600 text-white px-4 py-2 rounded-md font-medium">
                            Baca Selengkapnya
                        </a>
                    </div>
                    <div className="md:w-1/3 mb-6 md:mb-0">
                        <img src={logo} alt="Vincraft Bouquet Logo" className="mx-auto w-48 md:w-64" />
                    </div>
                </div>
            </section>


            {/* Contact Us */}
            <section id="contact" className="py-12 bg-white">
                <div className="max-w-6xl mx-auto px-4">
                    <h2 className="text-xl font-bold text-gray-800 mb-8 uppercase w-full text-center md:text-left">Hubungi Kami</h2>

                    <div className="flex flex-col md:flex-row">
                        <div className="w-full md:w-1/2 mb-8 md:mb-0">
                            <div className="space-y-4 md:max-w-md">
                                <div className="bg-pink-600 text-white rounded-lg p-4 flex items-start">
                                    <div className="mr-4 text-xl">
                                        <i className="fas fa-map-marker-alt"></i>
                                    </div>
                                    <div>
                                        <h3 className="font-medium mb-1">Alamat</h3>
                                        <p className="text-sm">Perumahan Grand Pertahunan Jajag, Kec. Gambiran, Kab. Banyuwangi, Jawa Timur</p>
                                    </div>
                                </div>

                                <div className="bg-pink-600 text-white rounded-lg p-4 flex items-start">
                                    <div className="mr-4 text-xl">
                                        <i className="fas fa-envelope"></i>
                                    </div>
                                    <div>
                                        <h3 className="font-medium mb-1">Email</h3>
                                        <p className="text-sm">info@vincraftbuket.com</p>
                                    </div>
                                </div>

                                <div className="bg-pink-600 text-white rounded-lg p-4 flex items-start">
                                    <div className="mr-4 text-xl">
                                        <i className="fas fa-phone"></i>
                                    </div>
                                    <div>
                                        <h3 className="font-medium mb-1">Kontak</h3>
                                        <p className="text-sm">+62 812-3456-7890 (Vipin)</p>
                                    </div>
                                </div>

                                <div className="bg-pink-600 text-white rounded-lg p-4 flex items-start">
                                    <div className="mr-4 text-xl">
                                        <i className="fas fa-clock"></i>
                                    </div>
                                    <div>
                                        <h3 className="font-medium mb-1">Waktu layanan</h3>
                                        <p className="text-sm">Senin - Minggu: 09.00 - 21.00</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Google Maps Embed */}
                        <div className="md:w-1/2">
                            <div className="h-64 rounded-lg overflow-hidden">
                                <iframe
                                    className="w-full h-full border-0"
                                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d246.65629935021127!2d114.18298497515028!3d-8.45058217626659!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dd3ff1c8ecddceb%3A0xd554dde9d1f591c1!2sPerumahan%20Grand%20Petahunan%20jajag!5e0!3m2!1sen!2sus!4v1747321060667!5m2!1sen!2sus"
                                    allowFullScreen
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                ></iframe>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <FooterUser />
        </div>
    )
}

export default Homepage
