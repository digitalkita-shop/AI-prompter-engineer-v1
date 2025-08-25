
import React, { useState, useEffect } from 'react';
import { useAppStore } from '../hooks/useAppStore';
import { Mode } from '../types';
import Button from './common/Button';
import Textarea from './common/Textarea';
import ImageUploader from './ImageUploader';
import OutputDisplay from './OutputDisplay';
import { generatePrompts, populateAnchorFieldsFromInstructions } from '../services/geminiService';
import { getLastSession, setLastSession, clearLastSession } from '../utils/storage';
import { validatePromptJson, getMinimalValidJson } from '../utils/validation';
import Input from './common/Input';
import Select from './common/Select';
import IntroText from './IntroText';
import Spinner from './common/Spinner';

const topicIdeas = [
  "Foto produk sepatu sneakers di tangga beton, gaya urban street style.",
  "Flat lay produk skincare di atas kain linen dengan properti daun monstera.",
  "Mockup hoodie hitam dengan logo di depan, dipakai model di studio minimalis.",
  "Foto burger dan kentang goreng di meja kayu dengan pencahayaan sinematik.",
  "Iklan parfum mewah di antara serpihan es dan cipratan air, nuansa segar dan elegan.",
  "Tas kulit wanita di kursi kafe vintage dengan secangkir kopi di sampingnya.",
  "Render 3D headphone melayang dengan latar belakang gradien warna-warni.",
  "Lilin aromaterapi menyala di samping tumpukan buku, menciptakan suasana cozy."
];

const promptIdeas = [
  "Foto close-up seekor kucing oranye dengan latar belakang cyberpunk neon, gaya sinematik.",
  "Logo minimalis untuk brand kopi, menggunakan bentuk biji kopi dan cangkir, palet warna coklat dan emas.",
  "Render 3D sebuah kursi futuristik yang melayang di ruangan putih bersih, pencahayaan lembut.",
  JSON.stringify({
    "goal": "Generate gambar konsep untuk karakter game fantasi.",
    "inputs": { "topic": "Prajurit elf dengan baju zirah bercahaya." },
    "style": { "tone": "epik", "persona": "art director" }
  }, null, 2),
  JSON.stringify({
    "goal": "Buat resep masakan fusion Italia-Indonesia",
    "inputs": { "topic": "Spaghetti dengan bumbu rendang pedas." },
    "constraints": ["Gunakan bahan-bahan yang mudah ditemukan."]
  }, null, 2),
];

const loadingMessages = [
    "AI sedang berpikir keras...",
    "Menganalisis detail gambar...",
    "Sedang menyusun prompt...",
    "Memformulasikan ide-ide...",
    "Hampir selesai, sentuhan akhir...",
    "Menghubungkan titik-titik...",
];

const getRandomTopic = () => topicIdeas[Math.floor(Math.random() * topicIdeas.length)];
const getRandomPrompt = () => promptIdeas[Math.floor(Math.random() * promptIdeas.length)];

const Workspace: React.FC = () => {
    const store = useAppStore();
    const [showRestoreToast, setShowRestoreToast] = useState(false);
    const [jsonInputError, setJsonInputError] = useState<string | null>(null);
    const [randomTopicPlaceholder, setRandomTopicPlaceholder] = useState(getRandomTopic);
    const [randomPromptPlaceholder, setRandomPromptPlaceholder] = useState(getRandomPrompt);
    const [loadingMessage, setLoadingMessage] = useState(loadingMessages[0]);
    const [isPopulatingAnchor, setIsPopulatingAnchor] = useState(false);

    useEffect(() => {
        if (getLastSession()) {
            setShowRestoreToast(true);
        }
    }, []);

    useEffect(() => {
        if (store.mode === Mode.TOPIC_ONLY) {
            setRandomTopicPlaceholder(getRandomTopic());
        }
        if (store.mode === Mode.TEXT_IMAGE) {
            setRandomPromptPlaceholder(getRandomPrompt());
        }
    }, [store.mode]);

     useEffect(() => {
        let interval: ReturnType<typeof setInterval> | null = null;
        if (store.isLoading) {
            // Immediately set the first message
            setLoadingMessage(loadingMessages[0]);
            interval = setInterval(() => {
                setLoadingMessage(prev => {
                    const currentIndex = loadingMessages.indexOf(prev);
                    const nextIndex = (currentIndex + 1) % loadingMessages.length;
                    return loadingMessages[nextIndex];
                });
            }, 3000); // Change message every 3 seconds
        }

        return () => {
            if (interval) {
                clearInterval(interval);
            }
        };
    }, [store.isLoading]);

    // Auto-populate anchor fields from briefing instructions
    useEffect(() => {
        const populateFields = async () => {
            if (store.mode === Mode.ANCHORED && store.instructions && !store.briefingInstructionsProcessedForAnchor) {
                setIsPopulatingAnchor(true);
                store.setError(null);
                try {
                    const results = await populateAnchorFieldsFromInstructions(store.instructions);
                    
                    store.setAnchorBackground(results.background || '');
                    store.setAnchorLighting(results.lighting || '');
                    store.setAnchorCameraAngle(results.cameraAngle || '');
                    store.setAnchorAdditionalElements(results.additionalElements || '');
                    store.setAnchorStyle(results.style || '');
                    store.setAnchorAspectRatio(results.aspectRatio || '');
                    store.setAnchorResolution(results.resolution || '');
                    store.setAnchorOutputNotes(results.outputNotes || '');
                    store.setBriefingInstructionsProcessedForAnchor(true);

                } catch (error) {
                    const errorMessage = error instanceof Error ? error.message : "Terjadi kesalahan";
                    store.setError(`Gagal memproses instruksi secara otomatis: ${errorMessage}`);
                } finally {
                    setIsPopulatingAnchor(false);
                }
            }
        };

        populateFields();
    }, [store.mode, store.instructions, store.briefingInstructionsProcessedForAnchor]);


    const handleRestore = () => {
        store.loadFromStorage(getLastSession());
        setShowRestoreToast(false);
    };

    const handleIgnore = () => {
        clearLastSession();
        setShowRestoreToast(false);
    };
    
    const handleGenerate = async () => {
        if (!store.mode) return; // Guard against empty mode

        store.setIsLoading(true);
        setJsonInputError(null);

        // Mode 3 JSON validation before sending
        if (store.mode === Mode.TEXT_IMAGE && store.promptText) {
            try {
                const parsed = JSON.parse(store.promptText);
                const validation = validatePromptJson(parsed);
                if (!validation.isValid) {
                    setJsonInputError(`JSON Input tidak valid: ${validation.errors.join(', ')}`);
                    store.setError(`JSON Input tidak valid.`);
                    return;
                }
            } catch (e) {
                // It's not JSON, treat as text, which is fine.
            }
        }


        try {
            const result = await generatePrompts({
                mode: store.mode,
                topic: store.topic,
                promptText: store.promptText,
                images: store.images,
                instructions: store.instructions,
                anchor: store.mode === Mode.ANCHORED ? {
                  background: store.anchorBackground,
                  lighting: store.anchorLighting,
                  cameraAngle: store.anchorCameraAngle,
                  additionalElements: store.anchorAdditionalElements,
                  style: store.anchorStyle,
                  aspectRatio: store.anchorAspectRatio,
                  resolution: store.anchorResolution,
                  outputNotes: store.anchorOutputNotes,
                } : undefined,
            });
            const prettyJson = JSON.stringify(result.json_prompt, null, 2);
            store.setOutputs(result.text_prompt, prettyJson);
            setLastSession(store.getStateForStorage());

        } catch (error) {
            store.setError(error instanceof Error ? error.message : "Terjadi kesalahan yang tidak diketahui.");
        }
    };
    
    const fixJsonInput = () => {
        store.setPromptText(JSON.stringify(getMinimalValidJson(), null, 2));
        setJsonInputError(null);
    };

    const isInputSufficient = () => {
        if (!store.mode) return false;

        switch (store.mode) {
            case Mode.TOPIC_ONLY:
                return store.topic.trim() !== '' && store.instructions.trim() !== '';
            case Mode.IMAGE_ONLY:
                return store.images.length > 0 && store.instructions.trim() !== '';
            case Mode.TEXT_IMAGE:
                return store.promptText.trim() !== '' && store.instructions.trim() !== '';
            case Mode.ANCHORED:
                 return store.images.length > 0 &&
                   store.anchorBackground.trim() !== '' &&
                   store.anchorLighting.trim() !== '' &&
                   store.anchorCameraAngle.trim() !== '' &&
                   store.anchorStyle.trim() !== '' &&
                   store.anchorAspectRatio.trim() !== '' &&
                   store.anchorResolution.trim() !== '';
            default:
                return false;
        }
    };

    return (
        <div className="max-w-3xl mx-auto px-4 py-8">
            <div className="space-y-4">
                {/* Restore Session Banner */}
                {showRestoreToast && (
                    <div className="w-full max-w-md mx-auto bg-white p-4 rounded-lg shadow-lg border border-gray-200 animate-fade-in flex items-center justify-between">
                        <p className="text-gray-800 text-sm font-medium">Pulihkan sesi sebelumnya?</p>
                        <div className="flex gap-2">
                            <Button onClick={handleRestore} className="!text-xs !py-1 !px-2">Pulihkan</Button>
                            <Button onClick={handleIgnore} variant="secondary" className="!text-xs !py-1 !px-2">Abaikan</Button>
                        </div>
                    </div>
                )}
                
                <IntroText />

                {/* Inputs Section */}
                <div className="w-full max-w-md mx-auto bg-white p-8 space-y-6 shadow-lg rounded-xl">
                    <div>
                        <label htmlFor="mode-select" className="sr-only">Pilih Mode</label>
                        <select
                            id="mode-select"
                            value={store.mode}
                            onChange={(e) => store.setMode(e.target.value as Mode)}
                            className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
                        >
                            <option value="" disabled>Apa yang lo butuhin?</option>
                            {Object.values(Mode).map((modeValue) => (
                                <option key={modeValue} value={modeValue}>{modeValue}</option>
                            ))}
                        </select>
                    </div>

                    {/* Dynamic Inputs */}
                    {store.mode && (
                        <div className="space-y-6 animate-fade-in" key={store.mode}>
                            {/* Mode 1: Buat Prompt Dari Topik */}
                            {store.mode === Mode.TOPIC_ONLY && (
                                <Textarea id="topic" label="Topik/Ide yang lo pikirin" value={store.topic} onChange={e => store.setTopic(e.target.value)} rows={3} placeholder={`Contoh: ${randomTopicPlaceholder}`} required />
                            )}
                            
                            {/* Mode 2: Buat Prompt Dari Gambar */}
                            {store.mode === Mode.IMAGE_ONLY && (
                                <ImageUploader label="Gambar referensi lo" required />
                            )}
                            
                            {/* Mode 3: Buat Prompt Dari Teks+Gambar */}
                            {store.mode === Mode.TEXT_IMAGE && (
                                <div>
                                    <Textarea id="prompt" label="Prompt (Teks/JSON)" value={store.promptText} onChange={e => store.setPromptText(e.target.value)} rows={6} placeholder={`Contoh:\n${randomPromptPlaceholder}`} required />
                                    {jsonInputError && (
                                        <div className="mt-2 p-2 bg-red-50 border border-red-200 text-red-800 rounded text-sm flex items-center justify-between">
                                            <span>{jsonInputError}</span>
                                            <Button onClick={fixJsonInput} variant="danger" className="!text-xs !py-1 !px-2">Perbaiki otomatis</Button>
                                        </div>
                                    )}
                                    <div className="mt-4">
                                      <ImageUploader label="Gambar referensi lo" />
                                    </div>
                                </div>
                            )}

                            {/* Mode 4: Buat Prompt Anchored */}
                            {store.mode === Mode.ANCHORED && (
                                <div className="relative">
                                     {isPopulatingAnchor && (
                                        <div className="absolute inset-0 bg-white bg-opacity-80 flex flex-col items-center justify-center z-10 rounded-lg">
                                            <Spinner />
                                            <p className="text-sm text-gray-600 mt-2">Menganalisis instruksi...</p>
                                        </div>
                                    )}
                                    <div className={`space-y-6 ${isPopulatingAnchor ? 'opacity-50' : ''}`}>
                                        <ImageUploader label="Gambar Referensi (1 utama, maks 2 tambahan)" required maxFiles={3} />
                                        
                                        <div className="space-y-4 p-4 border border-gray-200 rounded-lg">
                                          <h3 className="font-semibold text-gray-800">Variasi yang Diizinkan</h3>
                                          <Input 
                                            id="anchorBackground" 
                                            label="Background" 
                                            value={store.anchorBackground} 
                                            onChange={e => store.setAnchorBackground(e.target.value)} 
                                            required 
                                            placeholder="e.g., Minimalist Studio, Tropical Forest, Cityscape at Night"
                                          />
                                          <Select id="anchorLighting" label="Lighting" value={store.anchorLighting} onChange={e => store.setAnchorLighting(e.target.value)} required>
                                            <option value="" disabled>Pilih pencahayaan...</option>
                                            <option value="Golden Hour">Golden Hour (Sore Hari)</option>
                                            <option value="Cinematic Spotlight">Lampu Sorot Sinematik</option>
                                            <option value="Neon Glow">Cahaya Neon</option>
                                            <option value="Soft Natural Light">Cahaya Alami Lembut</option>
                                            <option value="Dramatic Shadows">Bayangan Dramatis</option>
                                            <option value="Neutral Studio Lighting">Pencahayaan Studio Netral</option>
                                          </Select>
                                          <Select id="anchorCameraAngle" label="Camera Angle" value={store.anchorCameraAngle} onChange={e => store.setAnchorCameraAngle(e.target.value)} required>
                                            <option value="" disabled>Pilih sudut kamera...</option>
                                            <option value="Front View">Tampak Depan (Front View)</option>
                                            <option value="3/4 Angle">Sudut 3/4 (3/4 Angle)</option>
                                            <option value="Side Profile">Profil Samping (Side Profile)</option>
                                            <option value="Low Angle">Sudut Rendah (Low Angle)</option>
                                            <option value="High Angle">Sudut Tinggi (High Angle)</option>
                                          </Select>
                                          <Input id="anchorAdditionalElements" label="Elemen Tambahan" value={store.anchorAdditionalElements} onChange={e => store.setAnchorAdditionalElements(e.target.value)} placeholder="e.g., sparkles, smoke, neon lights" optional />
                                        </div>

                                        <div className="space-y-4 p-4 border border-gray-200 rounded-lg">
                                          <h3 className="font-semibold text-gray-800">Kebutuhan Output</h3>
                                          <Select id="anchorStyle" label="Style" value={store.anchorStyle} onChange={e => store.setAnchorStyle(e.target.value)} required>
                                            <option value="" disabled>Pilih gaya visual...</option>
                                            <option value="Photorealistic">Fotorealistik</option>
                                            <option value="Cinematic">Sinematik</option>
                                            <option value="Magazine Editorial">Editorial Majalah</option>
                                            <option value="3D Render">Render 3D</option>
                                            <option value="Anime/Manga Style">Gaya Anime/Manga</option>
                                            <option value="Digital Fantasy Art">Seni Fantasi Digital</option>
                                          </Select>
                                          <Select id="anchorAspectRatio" label="Aspect Ratio" value={store.anchorAspectRatio} onChange={e => store.setAnchorAspectRatio(e.target.value)} required>
                                            <option value="" disabled>Pilih aspect ratio...</option>
                                            <option value="1:1">1:1 (Persegi)</option>
                                            <option value="16:9">16:9 (Layar Lebar)</option>
                                            <option value="9:16">9:16 (Vertikal)</option>
                                            <option value="4:3">4:3 (Klasik)</option>
                                            <option value="3:4">3:4 (Potret)</option>
                                          </Select>
                                          <Select id="anchorResolution" label="Resolution" value={store.anchorResolution} onChange={e => store.setAnchorResolution(e.target.value)} required>
                                            <option value="" disabled>Pilih resolusi...</option>
                                            <option value="Standard (1024px)">Standard (1024px)</option>
                                            <option value="High (2048px)">High (2048px)</option>
                                            <option value="4K">4K</option>
                                          </Select>
                                          <Textarea id="anchorOutputNotes" label="Detail Tambahan Hasil Akhir" value={store.anchorOutputNotes} onChange={e => store.setAnchorOutputNotes(e.target.value)} rows={2} placeholder="e.g., sharp details, clean composition, natural lighting" optional />
                                        </div>
                                    </div>
                                </div>
                            )}
                           
                           {store.mode && store.mode !== Mode.ANCHORED && (
                             <Textarea id="instructions" label="Instruksi tambahan dari user" value={store.instructions} onChange={e => store.setInstructions(e.target.value)} rows={3} placeholder="Contoh: Subjeknya astronot di Mars, gayanya surealis, angle-nya low-shot." required/>
                           )}
                        </div>
                    )}

                    <div className={`pt-4 ${store.mode ? 'border-t border-gray-200' : ''}`}>
                        <Button 
                            onClick={handleGenerate} 
                            disabled={!isInputSufficient() || isPopulatingAnchor} 
                            isLoading={store.isLoading} 
                            className="w-full py-3"
                        >
                            {store.isLoading ? loadingMessage : (store.textOutput || store.jsonOutput ? 'Jalankan Lagi' : 'Jalankan')}
                        </Button>
                    </div>
                </div>
                
                {/* Main Gemini Error Display */}
                {store.error && (
                    <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-md animate-fade-in">
                        <p className="font-bold">Kesalahan:</p>
                        <pre className="text-sm whitespace-pre-wrap">{store.error}</pre>
                    </div>
                )}
                
                {/* Output Section */}
                {(store.textOutput || store.jsonOutput) && !store.isLoading && (
                    <div className="mt-4 animate-fade-in">
                        <OutputDisplay />
                    </div>
                )}
            </div>
        </div>
    );
};

export default Workspace;