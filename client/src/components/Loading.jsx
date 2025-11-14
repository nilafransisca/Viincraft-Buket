import React from 'react'

function Loading() {
    return (
        <div className="flex items-center justify-center h-screen bg-white fixed top-0 left-0 right-0 bottom-0 z-[9999]">
            <div className="flex flex-col items-center space-y-4">
                <div className="w-12 h-12 border-4 border-pink-500 border-dashed rounded-full animate-spin"></div>
                <p className="text-pink-700 font-medium text-lg">Loading...</p>
            </div>
        </div>
    );
}

export default Loading
