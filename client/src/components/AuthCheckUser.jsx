import React, { useEffect } from 'react';
import axios from 'axios';

function AuthCheckUser() {
    const apiURL = import.meta.env.VITE_API_URL;

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            axios.get(`${apiURL}/users/verify/token`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }).then((res) => {
                if (!res.data.success) {
                    localStorage.removeItem('token');
                }
                else {
                    window.location.href = '/';
                }
            })
        }
    }, []);


    return (
        <>

        </>
    )
}

export default AuthCheckUser
