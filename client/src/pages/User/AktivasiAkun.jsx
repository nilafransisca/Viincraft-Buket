import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'

function AktivasiAkun() {
    const { email, token } = useParams();
    const apiURL = import.meta.env.VITE_API_URL;
    const [data, setData] = useState({});

    useEffect(() => {
        axios.post(`${apiURL}/users/verify/new-account`, {
            email: email,
            token: token
        }).then((res) => {
            setData(res.data);
        })
    }, []);

    return (
        <div className='flex justify-center items-center min-h-screen bg-gray-100 p-6'>
            <div className="w-full md:w-1/2 flex flex-col justify-center items-center p-8 bg-white shadow-lg rounded-lg">
                <h2 className="text-2xl font-semibold mb-6">{data.message}</h2>
                { data.success ? (
                    <a href='/auth/login' className="w-full bg-[#6D253C] text-white p-3 rounded-lg flex justify-center items-center gap-2 hover:bg-[#581C2B]">
                        Login
                    </a>
                ) : (
                        <a href='/' className="w-full bg-[#6D253C] text-white p-3 rounded-lg flex justify-center items-center gap-2 hover:bg-[#581C2B]">
                        Beranda
                    </a>
                )}
            </div>
        </div>
    )
}

export default AktivasiAkun
