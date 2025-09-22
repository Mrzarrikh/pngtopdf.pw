import React, { useState, useCallback, ChangeEvent, useMemo } from 'react';
import { GoogleGenAI } from "@google/genai";
import Header from './components/Header';
import FileUploader from './components/FileUploader';
import ImagePreview from './components/ImagePreview';
import ActionButton from './components/ActionButton';
import Spinner from './components/Spinner';
import ForSaleBanner from './components/ForSaleBanner';

declare global {
    interface Window {
        jspdf: any;
    }
}

const App: React.FC = () => {
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
    const [isConverting, setIsConverting] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
    const [aiDescription, setAiDescription] = useState<string | null>(null);
    const [aiError, setAiError] = useState<string | null>(null);

    const ai = useMemo(() => new GoogleGenAI({ apiKey: process.env.API_KEY }), []);

    const resetState = useCallback(() => {
        setImageFile(null);
        setImagePreviewUrl(null);
        setIsConverting(false);
        setError(null);
        setIsAnalyzing(false);
        setAiDescription(null);
        setAiError(null);
    }, []);

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                setError('Please upload a valid image file (PNG, JPG, etc.).');
                resetState();
                return;
            }
            // Reset previous results before loading new image
            setError(null);
            setAiError(null);
            setAiDescription(null);
            setIsConverting(false);
            setIsAnalyzing(false);

            setImageFile(file);
            setImagePreviewUrl(URL.createObjectURL(file));
        }
    };
    
    const convertToPdf = useCallback(async () => {
        if (!imagePreviewUrl || !imageFile) return;

        setIsConverting(true);
        setError(null);

        try {
            const { jsPDF } = window.jspdf;
            const img = new Image();
            img.src = imagePreviewUrl;

            img.onload = () => {
                const imgWidth = img.width;
                const imgHeight = img.height;
                const doc = new jsPDF({
                    orientation: imgWidth > imgHeight ? 'l' : 'p',
                    unit: 'px',
                    format: [imgWidth, imgHeight]
                });
                
                doc.addImage(img, 'JPEG', 0, 0, imgWidth, imgHeight);
                const pdfName = `${imageFile.name.split('.')[0]}.pdf`;
                doc.save(pdfName);
                setIsConverting(false);
            };

            img.onerror = () => {
                setError('Failed to load image for PDF conversion.');
                setIsConverting(false);
            };

        } catch (err) {
            console.error(err);
            setError('An unexpected error occurred during PDF conversion.');
            setIsConverting(false);
        }
    }, [imagePreviewUrl, imageFile]);

    const analyzeImage = useCallback(async () => {
        if (!imageFile) return;

        setIsAnalyzing(true);
        setAiError(null);
        setAiDescription(null);

        try {
            const toBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.readAsDataURL(file);
                reader.onload = () => resolve((reader.result as string).split(',')[1]);
                reader.onerror = error => reject(error);
            });

            const base64Data = await toBase64(imageFile);

            const imagePart = {
                inlineData: {
                    mimeType: imageFile.type,
                    data: base64Data,
                },
            };
            
            const textPart = {
                text: "Describe this image in detail.",
            };

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: { parts: [imagePart, textPart] },
            });

            setAiDescription(response.text);

        } catch (err) {
            console.error(err);
            setAiError('Failed to analyze the image. Please try again.');
        } finally {
            setIsAnalyzing(false);
        }
    }, [imageFile, ai]);

    return (
        <div className="min-h-screen bg-gray-900 text-white font-sans selection:bg-purple-500 selection:text-white">
            <ForSaleBanner />
            <div className="flex flex-col items-center p-4">
                <div className="w-full max-w-2xl mx-auto">
                    <Header />
                    <main className="mt-12 bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl shadow-2xl shadow-black/20 p-8 transition-all duration-300">
                        {error && (
                            <div className="mb-6 p-4 bg-red-500/20 text-red-300 border border-red-500 rounded-lg text-center">
                                {error}
                            </div>
                        )}
                        {!imagePreviewUrl ? (
                            <FileUploader onFileChange={handleFileChange} />
                        ) : (
                            <div className="flex flex-col items-center space-y-8">
                                <ImagePreview src={imagePreviewUrl} alt={imageFile?.name || 'Uploaded preview'} />
                                
                                <div className="flex flex-wrap items-center justify-center gap-4">
                                    <ActionButton onClick={convertToPdf} disabled={isConverting || isAnalyzing}>
                                        {isConverting ? <Spinner /> : (
                                            <>
                                                <DownloadIcon className="h-5 w-5 mr-2" />
                                                <span>Convert & Download</span>
                                            </>
                                        )}
                                    </ActionButton>
                                     <ActionButton onClick={analyzeImage} disabled={isAnalyzing || isConverting}>
                                        {isAnalyzing ? <Spinner /> : (
                                            <>
                                                <SparklesIcon className="h-5 w-5 mr-2" />
                                                <span>Analyze with AI</span>
                                            </>
                                        )}
                                    </ActionButton>
                                    <button
                                        onClick={resetState}
                                        className="px-6 py-3 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-colors duration-200 font-semibold"
                                    >
                                        Choose Another
                                    </button>
                                </div>

                                {aiError && (
                                    <div className="w-full p-4 bg-red-500/20 text-red-300 border border-red-500 rounded-lg text-left">
                                        <p className="font-semibold">AI Analysis Error:</p>
                                        <p>{aiError}</p>
                                    </div>
                                )}
                                {aiDescription && (
                                    <div className="w-full p-6 bg-gray-900/50 rounded-lg border border-gray-700">
                                        <h3 className="text-lg font-semibold text-purple-400 mb-3 flex items-center">
                                            <SparklesIcon className="h-5 w-5" />
                                            <span className="ml-2">AI Analysis</span>
                                        </h3>
                                        <p className="text-gray-300 whitespace-pre-wrap">{aiDescription}</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </main>
                </div>
                 <footer className="text-center mt-16 text-gray-500 text-sm">
                    <p>&copy; {new Date().getFullYear()} PngToPdf.Pw. All rights reserved.</p>
                    <p>Convert your images to PDF securely in your browser.</p>
                </footer>
            </div>
        </div>
    );
};

interface IconProps {
    className?: string;
}

const DownloadIcon: React.FC<IconProps> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);

const SparklesIcon: React.FC<IconProps> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.293 2.293a1 1 0 010 1.414L10 16l-4 4 4-4 5.293 5.293a1 1 0 001.414 0L21 18M10 5l.9-1.35a1 1 0 011.6 0L13 5M6 10l.9-1.35a1 1 0 011.6 0L10 10" />
    </svg>
);


export default App;