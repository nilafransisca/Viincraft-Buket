import React, { useEffect } from 'react';
import NavbarUser from '../../components/NavbarUser';
import { useParams } from 'react-router-dom';
import { useState } from 'react';
import axios from 'axios';
import SidebarUser from '../../components/SidebarUser';
import Loading from '../../components/Loading';

function Produk() {
    const { category } = useParams();
    const formattedCategory = category
        .replace(/-/g, ' ')
        .replace(/\b\w/g, char => char.toUpperCase()); // kapitalisasi awal kata
    const apiURL = import.meta.env.VITE_API_URL;
    const productPlaceholderImage = import.meta.env.VITE_PRODUCT_PLACEHOLDER_IMAGE;
    const productImagesURL = apiURL + '/assets/images/products';
    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);
    const [activeCategoryID, setActiveCategoryID] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [searchContent, setSearchContent] = useState('');

    useEffect(() => {

        async function fetchData() {
            const categoriesRes = (await axios.get(`${apiURL}/categories/get/all`)).data;

            if (categoriesRes.success) {
                setCategories(categoriesRes.categories);
            }

            const foundCategory = categoriesRes.categories.find(cat => cat.name === formattedCategory);

            if (foundCategory) {
                setActiveCategoryID(foundCategory.id);
            }

            const productsRes = (await axios.get(`${apiURL}/products/get/by-category-user/${foundCategory.id}`)).data;

            if (productsRes.success) {
                setProducts(productsRes.products);
            }

            setIsLoading(false);
        }

        fetchData();

    }, [category]);

    if (isLoading) {
        return <Loading />
    }

    const handleDetailClick = (productId) => {
        window.location.href = `/product/${category}/${productId}`;
    };

    const handleSearchChange = (e) => {
        setSearchContent(e.target.value);
    };

    const handleSearch = () => {
        if (searchContent === '') {
            window.location.reload();
            return;
        }

        axios.get(`${apiURL}/products/get/by-name-in-category/${searchContent}/${activeCategoryID}`).then(res => {
            if (res.data.success) {
                setProducts(res.data.products);
            }
            else {
                setProducts([]);
            }
        })
    };

    return (
        <div className='min-h-screen bg-gray-50 flex flex-col w-full'>
            <NavbarUser categories={categories} />

            <div className="flex-grow flex w-full">
                <div className="mx-auto py-8 w-full">
                    <div className="flex w-full">
                        {/* Sidebar */}
                        <SidebarUser categories={categories} activeCategory={category} />


                        {/* Main Content */}
                        <div className='ml-64 flex flex-col items-center w-full pt-16 px-20'>
                            {/* Search Bar */}
                            <div className="flex gap-2 mb-8 w-full items-center justify-center px-20">
                                <div className="w-full flex items-center">
                                    <input type="text" placeholder={`Cari Buket ${formattedCategory} Anda`} className="w-full pl-4 pr-10 py-2 rounded-lg bg-pink-100 focus:outline-none focus:ring-2 focus:ring-pink-300"
                                        onChange={handleSearchChange}
                                    />
                                    <i className="fas fa-search text-gray-400 -translate-x-8"></i>
                                </div>
                                <button className="px-6 py-2 bg-pink-800 text-white rounded-lg hover:bg-pink-900 cursor-pointer" onClick={handleSearch}>Cari</button>
                            </div>

                            {/* Product Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                {products.map((product) => (
                                    <div key={product.id} className="bg-white rounded-2xl p-4 shadow-sm">
                                        <div className="relative">
                                            <img src={`${productImagesURL}/${product.image || productPlaceholderImage}`} alt={product.name} className="w-full h-64 object-cover rounded-lg" />
                                        </div>
                                        <div className="mt-4">
                                            <h3 className="text-lg font-semibold">{product.name}</h3>
                                            <div className="flex justify-end mt-2">
                                                <button onClick={() => handleDetailClick(product.id)} className="text-sm bg-pink-800 text-white px-4 py-1 rounded-lg hover:bg-pink-900 transition-colors cursor-pointer">
                                                    Detail
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            {products.length === 0 && (
                                <div className="p-4 text-center">
                                    <p className="text-lg font-semibold">Produk tidak ditemukan</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Produk
