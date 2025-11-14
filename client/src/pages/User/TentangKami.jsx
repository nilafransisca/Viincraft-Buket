import React, { useEffect, useState } from 'react'
import NavbarUser from '../../components/NavbarUser'
import FooterUser from '../../components/FooterUser';
import Loading from '../../components/Loading';
import axios from 'axios';

function TentangKami() {
    const apiURL = import.meta.env.VITE_API_URL;
    const logo = `/assets/images/logovin.png`;
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            const categoriesRes = (await axios.get(`${apiURL}/categories/get/all`)).data;

            if (categoriesRes.success) {
                setCategories(categoriesRes.categories);
            }

            setLoading(false);
        }

        fetchData();
    }, []);

    if (loading) {
        return <Loading />
    }

    return (
        <div className='flex flex-col min-h-screen'>
            <NavbarUser categories={categories} />

            {/* Konten utama dengan padding-top untuk memberikan ruang bagi navbar fixed */}
            <div className="flex-grow pt-12">
                {/* Header Section - hapus mt-16 karena sudah diganti dengan pt-20 pada container */}
                <section className="bg-pink-100 py-16">
                    <div className="max-w-6xl mx-auto px-4 text-center">
                        <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">Tentang Vincraft Buket</h1>
                        <p className="text-gray-700 max-w-2xl mx-auto">
                            Mengenal lebih dekat dengan bisnis buket lokal pilihan Anda
                        </p>
                    </div>
                </section>

                {/* About Story Section */}
                <section className="py-12 bg-white">
                    <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center">
                        <div className="md:w-1/3 mb-6 md:mb-0">
                            <img src={logo} alt="Vincraft Bouquet Logo" className="mx-auto w-48 md:w-64" />
                        </div>
                        <div className="md:w-2/3 md:pl-8">
                            <h2 className="text-xl font-bold text-gray-800 mb-4 uppercase">Cerita Kami</h2>
                            <p className="text-gray-700 mb-4">
                                Vincraft Buket adalah usaha lokal dari Banyuwangi yang berdiri sejak tahun 2022. Berawal dari hobi merangkai bunga, pendiri kami memutuskan untuk menjadikannya bisnis yang dapat memberikan kebahagiaan bagi orang lain.
                            </p>
                            <p className="text-gray-700 mb-4">
                                Nama "Vincraft" diambil dari gabungan kata "Vipin" yang merupakan nama pendiri dan "Craft" yang menggambarkan keahlian dalam membuat sesuatu dengan tangan. Kami percaya bahwa setiap buket yang kami buat adalah hasil karya seni yang unik dan penuh makna.
                            </p>
                            <p className="text-gray-700 mb-4">
                                Dalam perjalanan kami sejak tahun 2022, Vincraft Buket telah melayani ratusan pelanggan di Banyuwangi dan sekitarnya. Kami berkomitmen untuk terus berinovasi dan memberikan pelayanan terbaik kepada setiap pelanggan.
                            </p>
                        </div>
                    </div>
                </section>

                {/* Our Mission Section */}
                <section className="py-12 bg-pink-50">
                    <div className="max-w-6xl mx-auto px-4">
                        <h2 className="text-xl font-bold text-gray-800 mb-8 uppercase text-center">Misi Kami</h2>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="bg-white rounded-lg shadow p-6 text-center">
                                <div className="text-pink-600 text-3xl mb-4">
                                    <i className="fas fa-heart"></i>
                                </div>
                                <h3 className="font-semibold text-gray-800 mb-2">Menyebarkan Kebahagiaan</h3>
                                <p className="text-gray-700">
                                    Memberikan kebahagiaan melalui rangkaian buket yang indah dan bermakna untuk setiap momen spesial dalam hidup Anda.
                                </p>
                            </div>

                            <div className="bg-white rounded-lg shadow p-6 text-center">
                                <div className="text-pink-600 text-3xl mb-4">
                                    <i className="fas fa-gem"></i>
                                </div>
                                <h3 className="font-semibold text-gray-800 mb-2">Kualitas Terbaik</h3>
                                <p className="text-gray-700">
                                    Menghadirkan buket dengan bahan-bahan berkualitas premium untuk memastikan kepuasan pelanggan.
                                </p>
                            </div>

                            <div className="bg-white rounded-lg shadow p-6 text-center">
                                <div className="text-pink-600 text-3xl mb-4">
                                    <i className="fas fa-paint-brush"></i>
                                </div>
                                <h3 className="font-semibold text-gray-800 mb-2">Kreativitas Tanpa Batas</h3>
                                <p className="text-gray-700">
                                    Selalu berinovasi dalam desain dan produk untuk menghadirkan pengalaman unik bagi setiap pelanggan.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Why Choose Us */}
                <section className="py-12 bg-white">
                    <div className="max-w-6xl mx-auto px-4">
                        <h2 className="text-xl font-bold text-gray-800 mb-8 uppercase text-center">Mengapa Memilih Kami?</h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="flex items-start">
                                <div className="text-pink-600 text-xl mr-4">
                                    <i className="fas fa-check-circle"></i>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-800 mb-2">Produk Berkualitas</h3>
                                    <p className="text-gray-700">
                                        Setiap buket dibuat dengan bahan-bahan terbaik dan dikerjakan dengan ketelitian tinggi untuk hasil yang sempurna.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start">
                                <div className="text-pink-600 text-xl mr-4">
                                    <i className="fas fa-check-circle"></i>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-800 mb-2">Desain Kustom</h3>
                                    <p className="text-gray-700">
                                        Kami menerima pesanan buket sesuai dengan keinginan dan kebutuhan Anda, menjadikan setiap buket unik.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start">
                                <div className="text-pink-600 text-xl mr-4">
                                    <i className="fas fa-check-circle"></i>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-800 mb-2">Pelayanan Cepat</h3>
                                    <p className="text-gray-700">
                                        Proses pemesanan hingga pengiriman yang cepat dan efisien untuk memenuhi kebutuhan Anda tepat waktu.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start">
                                <div className="text-pink-600 text-xl mr-4">
                                    <i className="fas fa-check-circle"></i>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-800 mb-2">Harga Terjangkau</h3>
                                    <p className="text-gray-700">
                                        Berbagai pilihan buket dengan harga yang bersahabat untuk setiap anggaran tanpa mengurangi kualitas.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* FAQ Section */}
                <section className="py-12 bg-white">
                    <div className="max-w-6xl mx-auto px-4">
                        <h2 className="text-xl font-bold text-gray-800 mb-8 uppercase text-center">Pertanyaan Umum</h2>

                        <div className="space-y-4 max-w-3xl mx-auto">
                            <div className="border border-gray-200 rounded-lg p-4">
                                <h3 className="font-semibold text-gray-800 mb-2">Berapa lama waktu pembuatan buket?</h3>
                                <p className="text-gray-700">
                                    Waktu pembuatan buket berkisar antara 1-3 hari kerja tergantung dari kompleksitas desain dan tingkat pesanan. Untuk pesanan khusus atau dalam jumlah besar mungkin memerlukan waktu lebih lama.
                                </p>
                            </div>

                            <div className="border border-gray-200 rounded-lg p-4">
                                <h3 className="font-semibold text-gray-800 mb-2">Apakah bisa melakukan pengiriman ke luar kota?</h3>
                                <p className="text-gray-700">
                                    Saat ini, pengiriman buket hanya tersedia untuk wilayah Banyuwangi. Kami belum melayani pengiriman ke luar kota.
                                </p>
                            </div>

                            <div className="border border-gray-200 rounded-lg p-4">
                                <h3 className="font-semibold text-gray-800 mb-2">Apakah tersedia buket untuk acara khusus?</h3>
                                <p className="text-gray-700">
                                    Tentu saja! Kami menyediakan buket untuk berbagai acara seperti ulang tahun, wisuda, pernikahan, lamaran, dan acara perusahaan. Kami juga menerima pesanan khusus sesuai dengan tema acara Anda.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            <FooterUser />
        </div>
    )
}

export default TentangKami
