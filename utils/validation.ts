import { PromptJson, ValidationResult } from '../types';

export const validatePromptJson = (data: any): ValidationResult => {
  const errors: string[] = [];
  if (!data) return { isValid: false, errors: ["JSON kosong atau tidak terdefinisi."] };

  if (data.role !== "prompt_engineer") {
    errors.push(`'role' harus "prompt_engineer", tapi diterima "${data.role}".`);
  }
  if (typeof data.goal !== 'string' || !data.goal) {
    errors.push("'goal' wajib diisi dengan string yang tidak kosong.");
  }
  if (!data.deliverable) {
    errors.push("Objek 'deliverable' wajib ada.");
  } else {
    if (data.deliverable.type !== "prompt") {
      errors.push(`'deliverable.type' harus "prompt", tapi diterima "${data.deliverable.type}".`);
    }
    if (data.deliverable.format !== "text" && data.deliverable.format !== "json") {
      errors.push(`'deliverable.format' harus "text" atau "json", tapi diterima "${data.deliverable.format}".`);
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const getMinimalValidJson = (): PromptJson => ({
  role: "prompt_engineer",
  goal: "Tolong definisikan tujuan utamanya di sini.",
  inputs: {
    topic: "",
    references: []
  },
  constraints: [],
  style: {
    tone: "netral",
    persona: "asisten yang membantu"
  },
  deliverable: {
    type: "prompt",
    format: "json",
    notes: ""
  },
  version: "1.0.0"
});