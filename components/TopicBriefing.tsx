
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../hooks/useAppStore';
import { breakdownTopic } from '../services/geminiService';
import Button from './common/Button';
import Textarea from './common/Textarea';
import IntroText from './IntroText';

const TopicBriefing: React.FC = () => {
    const [idea, setIdea] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();
    const { setTopic, setInstructions, setPromptText } = useAppStore();
    
    const placeholder = "cth., seorang astronot pria dengan helm kaca dan t-shirt hitam ikon senyum, sedang bersantai di sofa beludru merah di tengah padang pasir Mars sambil menyeruput es teh.";

    const handleContinue = async () => {
        if (!idea.trim()) {
            setError("Tolong masukkan ide gambarmu dulu.");
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const { topic, instructions } = await breakdownTopic(idea);
            // Pre-fill the fields for various modes. The user will select the mode in the workspace.
            setTopic(topic);
            setPromptText(topic); // For TEXT_IMAGE mode
            setInstructions(instructions);
            navigate('/workspace');
        } catch (err) {
            setError(err instanceof Error ? err.message : "Terjadi kesalahan yang tidak diketahui saat memproses ide Anda.");
            setIsLoading(false);
        }
    };

    const handleSkip = () => {
        navigate('/workspace');
    };

    return (
        <div className="max-w-3xl mx-auto px-4 py-8">
            <div className="space-y-4">
                <IntroText />
                
                <div className="w-full max-w-md mx-auto bg-white p-8 space-y-6 shadow-lg rounded-xl">
                    <div>
                        <h1 className="text-3xl font-bold mb-2 animate-gradient-text">Topik apa yang ingin lo buatkan konten?</h1>
                        <p className="text-gray-500">Beri tahu AI ide gambarmu dalam satu kalimat, dan kami akan coba memisahkannya untukmu.</p>
                    </div>

                    <div className="space-y-4">
                        <Textarea 
                            id="idea"
                            label="Ide konten"
                            hideLabel={true}
                            value={idea}
                            onChange={(e) => {
                                setIdea(e.target.value);
                                if (error) setError(null);
                            }}
                            rows={5}
                            placeholder={placeholder}
                            required
                        />
                        {error && <p className="text-sm text-red-600 !mt-2">{error}</p>}
                    </div>

                    <div className="space-y-3">
                        <Button 
                            onClick={handleContinue}
                            isLoading={isLoading}
                            disabled={!idea.trim() || isLoading}
                            className="w-full !py-3"
                        >
                            Lanjutkan & Isi Formulir
                        </Button>
                        <button 
                            onClick={handleSkip}
                            className="w-full text-center text-sm text-gray-500 hover:text-gray-700 hover:underline focus:outline-none focus:ring-2 focus:ring-purple-500 rounded-md"
                        >
                            mau skip langkah ini dan lanjut?
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TopicBriefing;