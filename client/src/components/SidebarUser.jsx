import React from 'react'
import { Link } from 'react-router-dom';

function SidebarUser({ categories, activeCategory }) {

    const convertToSlug = (str) => {
        return str.replace(/ /g, '-').toLowerCase();
    }

    return (
        <>
            {/* Sidebar */}
            <aside className="w-64 bg-pink-200 left-0 top-0 pt-20 fixed h-screen px-2" id='sidebar'>
                <div className="space-y-3">
                    {categories.map((categoryMap) => (
                        <Link
                            key={categoryMap.id}
                            to={`/product/${convertToSlug(categoryMap.name)}`}
                            className={`block px-3 py-2 rounded ${activeCategory === convertToSlug(categoryMap.name) ? 'bg-pink-800 text-white' : 'text-gray-700 hover:text-gray-900'}`}
                        >
                            {categoryMap.name}
                        </Link>
                    ))}
                </div>
            </aside>
            
            

        </>
    )
}

export default SidebarUser
