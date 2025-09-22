
import React from 'react';

interface ImagePreviewProps {
    src: string;
    alt: string;
}

const ImagePreview: React.FC<ImagePreviewProps> = ({ src, alt }) => {
    return (
        <div className="w-full max-w-md bg-black/20 p-2 rounded-lg border border-gray-700">
             <p className="text-center text-sm text-gray-400 mb-2 truncate px-2" title={alt}>{alt}</p>
            <img 
                src={src} 
                alt={alt}
                className="max-h-80 w-auto object-contain rounded-md mx-auto" 
            />
        </div>
    );
};

export default ImagePreview;
