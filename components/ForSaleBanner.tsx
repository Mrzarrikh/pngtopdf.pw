import React from 'react';

const ForSaleBanner: React.FC = () => {
    return (
        <div className="w-full bg-yellow-400 text-gray-900 text-center p-3 font-semibold shadow-lg sticky top-0 z-50">
            <span>This website is for sale.</span>
            <a href="mailto:contact@example.com" className="ml-2 underline hover:text-purple-700 transition-colors">
                Contact me.
            </a>
        </div>
    );
};

export default ForSaleBanner;
