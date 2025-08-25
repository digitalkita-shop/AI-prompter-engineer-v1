
import React, { useState, useEffect } from 'react';
import { useAppStore } from '../hooks/useAppStore';
import Button from './common/Button';
import { validatePromptJson } from '../utils/validation';
import type { ValidationResult } from '../types';
import { useNavigate } from 'react-router-dom';

const CopyIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 01-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5a3.375 3.375 0 00-3.375-3.375H9.75" />
    </svg>
);


const OutputDisplay: React.FC = () => {
    const { textOutput, jsonOutput, setIsGeneratingImage, setGeneratedImageUrl, setImageGenerationError } = useAppStore();
    const [activeTab, setActiveTab] = useState<'text' | 'json'>('text');
    const [copyStatus, setCopyStatus] = useState<'text' | 'json' | null>(null);
    const [validation, setValidation] = useState<ValidationResult>({ isValid: true, errors: [] });
    const navigate = useNavigate();

    useEffect(() => {
        if (jsonOutput) {
            try {
                const parsed = JSON.parse(jsonOutput);
                setValidation(validatePromptJson(parsed));
            } catch (e) {
                setValidation({ isValid: false, errors: ["Gagal mem-parsing JSON."] });
            }
        } else {
            setValidation({ isValid: true, errors: [] });
        }
    }, [jsonOutput]);

    const handleCopy = (content: string, type: 'text' | 'json') => {
        navigator.clipboard.writeText(content);
        setCopyStatus(type);
        setTimeout(() => setCopyStatus(null), 2000);
    };

    const handleProceedToGenerateImage = () => {
        // Clear previous results and set loading state before navigating
        setIsGeneratingImage(true);
        setGeneratedImageUrl(null);
        setImageGenerationError(null);
        navigate('/result');
    };

    if (!textOutput && !jsonOutput) {
        return null;
    }

    return (
        <div className="bg-white shadow-lg rounded-lg border border-gray-200 overflow-hidden">
            <div className="flex border-b border-gray-200">
                <button
                    onClick={() => setActiveTab('text')}
                    className={`px-4 py-3 font-medium transition-colors border-b-2 ${activeTab === 'text' ? 'border-indigo-500 text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                >
                    Prompt Teks
                </button>
                <button
                    onClick={() => setActiveTab('json')}
                    className={`px-4 py-3 font-medium transition-colors border-b-2 flex items-center gap-2 ${activeTab === 'json' ? 'border-indigo-500 text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                >
                    Prompt JSON
                    {!validation.isValid && <span className="w-2 h-2 bg-red-500 rounded-full"></span>}
                </button>
            </div>
            <div className="relative">
                <div className="p-4 bg-gray-50">
                    {activeTab === 'text' && textOutput && (
                        <>
                            <Button
                                variant="secondary"
                                className="absolute top-4 right-4 text-xs !py-1 !px-2"
                                onClick={() => handleCopy(textOutput, 'text')}
                            >
                                {copyStatus === 'text' ? 'Tersalin!' : <CopyIcon className="w-4 h-4" />}
                            </Button>
                            <pre className="whitespace-pre-wrap font-mono text-sm text-gray-800">{textOutput}</pre>
                        </>
                    )}
                    {activeTab === 'json' && jsonOutput && (
                        <>
                            <Button
                                variant="secondary"
                                className="absolute top-4 right-4 text-xs !py-1 !px-2"
                                onClick={() => handleCopy(jsonOutput, 'json')}
                            >
                                {copyStatus === 'json' ? 'Tersalin!' : <CopyIcon className="w-4 h-4" />}
                            </Button>
                            {!validation.isValid && (
                                <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-800 rounded-md text-sm">
                                    <p className="font-bold">Peringatan Validasi JSON:</p>
                                    <ul className="list-disc list-inside mt-1">
                                        {validation.errors.map((err, i) => <li key={i}>{err}</li>)}
                                    </ul>
                                </div>
                            )}
                            <pre className="whitespace-pre-wrap font-mono text-sm text-gray-800">{jsonOutput}</pre>
                        </>
                    )}
                </div>
            </div>
            <div className="px-4 py-3 border-t border-gray-200 bg-white space-y-3">
                <Button 
                    onClick={handleProceedToGenerateImage}
                    className="w-full !py-3"
                    variant="primary"
                    disabled={!textOutput}
                >
                    Lanjutkan & Buat Gambar dari Prompt Teks
                </Button>
                <p className="text-center text-xs text-gray-500 italic">
                    Ada masukan? <a href="https://digitalkita.notion.site/24ddf8208356801fa5f0df46f39b5dc9?pvs=105" target="_blank" rel="noopener noreferrer" className="underline font-semibold text-indigo-600 hover:text-indigo-700">Kasih kritik & saran lo di sini.</a>
                </p>
            </div>
        </div>
    );
};

export default OutputDisplay;