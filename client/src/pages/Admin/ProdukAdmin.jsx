import React, { useEffect, useState } from 'react'
import SidebarAdmin from '../../components/SidebarAdmin'
import HeaderAdmin from '../../components/HeaderAdmin'
import Loading from '../../components/Loading';
import { DropdownMenu } from 'radix-ui';
import axios from 'axios';
import { FaEdit, FaTrash } from 'react-icons/fa';
import TambahProduk from '../../components/TambahProduk';
import HapusProduk from '../../components/HapusProduk';
import EditProduk from '../../components/EditProduk';

function ProdukAdmin() {
    const apiURL = import.meta.env.VITE_API_URL;
    const productPlaceholderImage = import.meta.env.VITE_PRODUCT_PLACEHOLDER_IMAGE;
    const productImagesURL = apiURL + '/assets/images/products';
    const [loading, setLoading] = useState(true);
    const [categories, setCategories] = useState([]);
    const [activeCategory, setActiveCategory] = useState({});
    const [products, setProducts] = useState([]);
    const [openTambahProdukModal, setOpenTambahProdukModal] = useState(false);
    const [openHapusProdukModal, setOpenHapusProdukModal] = useState(false);
    const [openEditProdukModal, setOpenEditProdukModal] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState({});

    useEffect(() => {
        async function fetchData() {
            const categoriesRes = (await axios.get(`${apiURL}/categories/get/all`)).data;

            if (categoriesRes.success) {
                setCategories(categoriesRes.categories);
                setActiveCategory(categoriesRes.categories[0]);
            }
        }

        fetchData();
    }, []);

    useEffect(() => {
        if (!activeCategory) {
            return;
        }
        async function fetchData() {
            const productsRes = (await axios.get(`${apiURL}/products/get/by-category/${activeCategory.id}`)).data;

            if (productsRes.success) {
                setProducts(productsRes.products);
            }

            setLoading(false);
        }

        fetchData();
    }, [activeCategory]);

    const handleCategoryChange = (category) => {
        setActiveCategory(category);
    };

    const handleDeleteClick = (product) => {
        setSelectedProduct(product);
        setOpenHapusProdukModal(true);
    };

    const handleEditClick = (product) => {
        setSelectedProduct(product);
        setOpenEditProdukModal(true);
    };


    if (loading) {
        return <Loading />
    }

    return (
        <div className='flex min-h-screen bg-gray-100'>
            <SidebarAdmin />
            {/* Main Content */}
            <div className="flex-1">
                <HeaderAdmin />

                <main className='p-6 ml-64'>
                    <div className='bg-gray-200 rounded-lg p-6'>
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold">Produk</h2>
                            <div className="flex items-center space-x-3">
                                <DropdownMenu.Root>
                                    <DropdownMenu.Trigger asChild>
                                        <button className="bg-white text-[#6D253C] px-4 py-2 rounded-md border border-[#6D253C] hover:bg-gray-50 flex items-center cursor-pointer">
                                            <span>Kategori: {activeCategory.name}</span>
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                            </svg>
                                        </button>
                                    </DropdownMenu.Trigger>
                                    <DropdownMenu.Content className='mt-2 w-56 bg-white rounded-lg shadow-lg z-20 py-2 max-h-64 overflow-y-auto'>
                                        {categories.map((category) => (
                                            <DropdownMenu.Item key={category.id} onClick={() => handleCategoryChange(category)}
                                                className={`px-4 py-2 text-left w-full hover:bg-gray-100 ${activeCategory.name === category.name ? "bg-gray-100 text-[#6D253C] font-medium" : ""} cursor-pointer`}>
                                                {category.name}
                                            </DropdownMenu.Item>
                                        ))}
                                    </DropdownMenu.Content>
                                </DropdownMenu.Root>

                                <button className='bg-[#6D253C] text-white px-4 py-2 rounded-md hover:bg-[#8e3350] flex items-center cursor-pointer' onClick={() => setOpenTambahProdukModal(true)}>
                                    Tambah Produk
                                </button>
                            </div>
                        </div>

                        {/* Product list */}
                        <div className='space-y-4'>
                            {products.map((product) => (
                                <div key={product.id} className="bg-white rounded-lg shadow overflow-hidden">
                                    <div className='flex'>
                                        <div className='w-32 h-32 flex-shrink-0'>
                                            <img src={`${productImagesURL}/${product.image || productPlaceholderImage}`} alt={product.name}
                                                className='w-full h-full object-cover' />
                                        </div>
                                        <div className='flex-grow p-4 flex flex-col md:flex-row justify-between'>
                                            <div>
                                                <h3 className="text-lg font-bold">{product.name}</h3>
                                                <p className="text-sm text-gray-600 mb-1">Kategori: {product.category.name}</p>
                                                <p className="text-sm font-medium">Rp {product.price}</p>
                                                <p className="text-sm">Stok: {product.is_available ? "Tersedia" : "Tidak Tersedia"}</p>
                                            </div>
                                            <div className="flex space-x-2 mt-3 md:mt-0">
                                                <button className="w-8 h-8 flex items-center justify-center rounded-md bg-[#6D253C] text-white hover:bg-[#8e3350] cursor-pointer" onClick={() => handleEditClick(product)}>
                                                    <FaEdit size={14} />
                                                </button>
                                                <button className="w-8 h-8 flex items-center justify-center rounded-md bg-[#6D253C] text-white hover:bg-[#8e3350] cursor-pointer" onClick={() => handleDeleteClick(product)}>
                                                    <FaTrash size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {products.length === 0 && <p className='text-center text-lg font-semibold'>Tidak ada produk</p>}
                        </div>
                    </div>
                </main>
            </div>

            <TambahProduk open={openTambahProdukModal} onOpenChange={setOpenTambahProdukModal} categories={categories} />
            <HapusProduk open={openHapusProdukModal} onOpenChange={setOpenHapusProdukModal} productId={selectedProduct.id} productName={selectedProduct.name} />
            <EditProduk open={openEditProdukModal} onOpenChange={setOpenEditProdukModal} product={selectedProduct} />
        </div>
    )
}

export default ProdukAdmin
