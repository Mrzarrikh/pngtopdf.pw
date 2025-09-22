import React from 'react';

const Header: React.FC = () => {
    return (
        <header className="text-center py-6">
            <h1 className="text-5xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
                PngToPdf.Pw
            </h1>
            <p className="mt-3 text-lg text-gray-400 max-w-xl mx-auto">
                Instantly transform your images into high-quality PDF files. Simple, fast, and secure.
            </p>
        </header>
    );
};

export default Header;