
import { create } from 'zustand';
import { Mode, ImageFile, PromptJson } from '../types';

interface AppState {
  mode: Mode | '';
  topic: string;
  promptText: string;
  images: ImageFile[];
  instructions: string;
  textOutput: string;
  jsonOutput: string;
  isLoading: boolean;
  error: string | null;
  jsonValidationError: string | null;
  model: 'gemini-2.5-flash';
  briefingInstructionsProcessedForAnchor: boolean;

  // Anchored Mode Specific State
  anchorBackground: string;
  anchorLighting: string;
  anchorCameraAngle: string;
  anchorAdditionalElements: string;
  anchorStyle: string;
  anchorAspectRatio: string;
  anchorResolution: string;
  anchorOutputNotes: string;

  // Image Generation State
  isGeneratingImage: boolean;
  generatedImageUrl: string | null;
  imageGenerationError: string | null;

  setMode: (mode: Mode) => void;
  setTopic: (topic: string) => void;
  setPromptText: (promptText: string) => void;
  setImages: (images: ImageFile[]) => void;
  setInstructions: (instructions: string) => void;
  setOutputs: (text: string, json: string) => void;
  setIsLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setJsonValidationError: (error: string | null) => void;
  setBriefingInstructionsProcessedForAnchor: (processed: boolean) => void;

  setAnchorBackground: (value: string) => void;
  setAnchorLighting: (value: string) => void;
  setAnchorCameraAngle: (value: string) => void;
  setAnchorAdditionalElements: (value: string) => void;
  setAnchorStyle: (value: string) => void;
  setAnchorAspectRatio: (value: string) => void;
  setAnchorResolution: (value: string) => void;
  setAnchorOutputNotes: (value: string) => void;

  setIsGeneratingImage: (generating: boolean) => void;
  setGeneratedImageUrl: (url: string | null) => void;
  setImageGenerationError: (error: string | null) => void;
  
  clearAll: () => void;
  getStateForStorage: () => Omit<AppState, 'isLoading' | 'error' | 'jsonValidationError'>;
  loadFromStorage: (state: any) => void;
}

const initialState = {
  mode: '' as Mode | '',
  topic: '',
  promptText: '',
  images: [],
  instructions: '',
  textOutput: '',
  jsonOutput: '',
  isLoading: false,
  error: null,
  jsonValidationError: null,
  model: 'gemini-2.5-flash' as 'gemini-2.5-flash',
  briefingInstructionsProcessedForAnchor: false,
  anchorBackground: '',
  anchorLighting: '',
  anchorCameraAngle: '',
  anchorAdditionalElements: '',
  anchorStyle: '',
  anchorAspectRatio: '',
  anchorResolution: '',
  anchorOutputNotes: '',
  isGeneratingImage: false,
  generatedImageUrl: null,
  imageGenerationError: null,
};

export const useAppStore = create<AppState>((set, get) => ({
  ...initialState,

  setMode: (mode) => {
    // When changing modes, reset most fields but preserve the core ideas
    // from the briefing screen so they can be used across different modes.
    set(state => ({ 
        ...initialState, 
        topic: state.topic,
        promptText: state.promptText,
        instructions: state.instructions,
        // Preserve the processing flag to avoid re-running the AI call unnecessarily.
        briefingInstructionsProcessedForAnchor: state.briefingInstructionsProcessedForAnchor,
        mode: mode,
    }));
  },
  setTopic: (topic) => set({ topic }),
  setPromptText: (promptText) => set({ promptText }),
  setImages: (images) => set({ images }),
  setInstructions: (instructions) => set({ instructions, briefingInstructionsProcessedForAnchor: false }),
  setOutputs: (text, json) => set({ 
    textOutput: text, 
    jsonOutput: json, 
    error: null, 
    isLoading: false,
    // Reset image state when new prompts are generated
    isGeneratingImage: false,
    generatedImageUrl: null,
    imageGenerationError: null,
  }),
  setIsLoading: (loading) => set({ isLoading: loading, error: null }),
  setError: (error) => set({ error, isLoading: false }),
  setJsonValidationError: (error) => set({ jsonValidationError: error }),
  setBriefingInstructionsProcessedForAnchor: (processed) => set({ briefingInstructionsProcessedForAnchor: processed }),
  
  setAnchorBackground: (value) => set({ anchorBackground: value }),
  setAnchorLighting: (value) => set({ anchorLighting: value }),
  setAnchorCameraAngle: (value) => set({ anchorCameraAngle: value }),
  setAnchorAdditionalElements: (value) => set({ anchorAdditionalElements: value }),
  setAnchorStyle: (value) => set({ anchorStyle: value }),
  setAnchorAspectRatio: (value) => set({ anchorAspectRatio: value }),
  setAnchorResolution: (value) => set({ anchorResolution: value }),
  setAnchorOutputNotes: (value) => set({ anchorOutputNotes: value }),

  setIsGeneratingImage: (generating) => set({ isGeneratingImage: generating }),
  setGeneratedImageUrl: (url) => set({ generatedImageUrl: url }),
  setImageGenerationError: (error) => set({ imageGenerationError: error }),

  clearAll: () => set({ ...initialState, images: [] }),
  
  getStateForStorage: () => {
    const { isLoading, error, jsonValidationError, ...rest } = get();
    return rest;
  },

  loadFromStorage: (state) => {
    if (state) {
      set(state);
    }
  },
}));