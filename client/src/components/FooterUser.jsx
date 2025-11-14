import React from 'react'

function FooterUser() {
    const logo = `/assets/images/logovin.png`;


    return (
        <footer className="bg-pink-900 text-white py-8 w-full">
            <div className="max-w-6xl mx-auto px-4 text-center">
                <img src={logo} alt="Vincraft Logo" className="h-12 mx-auto mb-4" />
                <p className="text-sm mb-4">
                    Vincraft Buket - Tunjukkan buket bunga unik, cantik, dengan detail custom handmade dari Banyuwangi sejak 2022.
                </p>
                <p className="text-xs">Copyright 2025 by Vincraft Buket</p>
            </div>
        </footer>
    )
}

export default FooterUser
