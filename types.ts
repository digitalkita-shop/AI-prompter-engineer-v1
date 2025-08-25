export enum Mode {
  TOPIC_ONLY = "Buat Prompt Dari Topik",
  IMAGE_ONLY = "Buat Prompt Dari Gambar",
  TEXT_IMAGE = "Buat Prompt Dari Teks+Gambar",
  ANCHORED = "Buat Prompt Anchored",
}

export interface ImageFile {
  name: string;
  type: string;
  base64: string;
  previewUrl?: string;
}

export interface PromptJson {
  role: "prompt_engineer";
  goal: string;
  inputs: {
    topic: string;
    references: string[];
  };
  constraints: string[];
  style: {
    tone: string;
    persona: string;
  };
  deliverable: {
    type: "prompt";
    format: "text" | "json";
    notes: string;
  };
  version: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}