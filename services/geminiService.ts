
import { GoogleGenAI, GenerateContentResponse, Part, Type } from "@google/genai";
import { Mode, ImageFile } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

interface GeneratePromptsParams {
  mode: Mode;
  topic: string;
  promptText: string;
  images: ImageFile[];
  instructions: string;
  anchor?: {
    background: string;
    lighting: string;
    cameraAngle: string;
    additionalElements: string;
    style: string;
    aspectRatio: string;
    resolution: string;
    outputNotes: string;
  }
}

export interface AnchorFields {
    background: string;
    lighting: string;
    cameraAngle: string;
    additionalElements: string;
    style: string;
    aspectRatio: string;
    resolution: string;
    outputNotes: string;
}

export const generateImage = async (prompt: string): Promise<string> => {
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-3.0-generate-002',
            prompt: prompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/jpeg',
                aspectRatio: '1:1',
            },
        });
        
        if (response.generatedImages && response.generatedImages.length > 0 && response.generatedImages[0].image?.imageBytes) {
            return response.generatedImages[0].image.imageBytes;
        } else {
            throw new Error("API tidak mengembalikan gambar.");
        }
    } catch (apiError) {
        console.error("Panggilan Imagen API gagal:", apiError);
        throw new Error(`Gagal membuat gambar: ${apiError instanceof Error ? apiError.message : String(apiError)}`);
    }
};

export const populateAnchorFieldsFromInstructions = async (instructions: string): Promise<AnchorFields> => {
    const systemInstruction = "You are a creative assistant for a prompt engineer. Your task is to take a user's free-form idea and populate a structured form for an 'anchored' image generation task. Analyze the user's instructions to extract any specified details. For any details that are not specified, you must creatively suggest a suitable, high-quality value that complements the user's core idea. Your response must be a single, valid JSON object conforming to the provided schema. Ensure every field has a value.";
    
    const lightingOptions = ['Golden Hour', 'Cinematic Spotlight', 'Neon Glow', 'Soft Natural Light', 'Dramatic Shadows', 'Neutral Studio Lighting'].join(', ');
    const cameraAngleOptions = ['Front View', '3/4 Angle', 'Side Profile', 'Low Angle', 'High Angle'].join(', ');
    const styleOptions = ['Photorealistic', 'Cinematic', 'Magazine Editorial', '3D Render', 'Anime/Manga Style', 'Digital Fantasy Art'].join(', ');
    const aspectRatioOptions = ['1:1', '16:9', '9:16', '4:3', '3:4'].join(', ');
    const resolutionOptions = ['Standard (1024px)', 'High (2048px)', '4K'].join(', ');

    const userPrompt = `Analyze the following instructions for generating an image. First, extract any explicit details the user has provided. Then, for any field that is still empty, creatively suggest a suitable value that logically fits the user's overall theme. Every field in the final JSON must have a value.

Instructions: "${instructions}"

Populate the following fields:
- background: The scene, environment, or backdrop. (e.g., "Minimalist Studio", "Tropical Forest", "Cityscape at Night")
- lighting: Choose the most fitting option from this list: [${lightingOptions}].
- cameraAngle: Choose the most fitting option from this list: [${cameraAngleOptions}].
- additionalElements: Any extra objects or effects mentioned or suggested. (e.g., "sparkles, smoke, neon lights")
- style: Choose the most fitting option from this list: [${styleOptions}].
- aspectRatio: Choose the most fitting option from this list: [${aspectRatioOptions}].
- resolution: Suggest a suitable resolution from this list: [${resolutionOptions}].
- outputNotes: Suggest a brief note on final image details. (e.g., "sharp details, clean composition, natural lighting")`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [{ text: userPrompt }] },
        config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    background: { type: Type.STRING, description: "The scene or backdrop." },
                    lighting: { type: Type.STRING, description: "The type of light." },
                    cameraAngle: { type: Type.STRING, description: "The camera perspective." },
                    additionalElements: { type: Type.STRING, description: "Extra objects or effects." },
                    style: { type: Type.STRING, description: "The visual style." },
                    aspectRatio: { type: Type.STRING, description: "The image aspect ratio." },
                    resolution: { type: Type.STRING, description: "Suggested resolution." },
                    outputNotes: { type: Type.STRING, description: "Notes for the final image output." },
                },
                required: ["background", "lighting", "cameraAngle", "additionalElements", "style", "aspectRatio", "resolution", "outputNotes"],
            },
            thinkingConfig: { thinkingBudget: 0 },
        }
    });
    
    const rawText = response.text;
    if (!rawText) {
        throw new Error("Panggilan API gagal: Respons dari model kosong.");
    }

    try {
        const parsed = JSON.parse(rawText.trim());
        return parsed as AnchorFields;
    } catch (e) {
        console.error("Gagal mem-parsing JSON dari model:", e, "Respons mentah:", rawText);
        throw new Error(`Gagal mem-parsing respons JSON dari model. Respons mentah: ${rawText}`);
    }
};


export const breakdownTopic = async (idea: string): Promise<{ topic: string; instructions: string }> => {
    const systemInstruction = "You are an assistant that helps break down a user's single-sentence idea for an image into a structured topic and detailed instructions for a prompt engineer. Respond with a single, valid JSON object that conforms to the provided schema.";
    
    const userPrompt = `Here is the user's idea: "${idea}". Break this down into a 'topic' and 'instructions'. The 'topic' should be a concise summary of the core subject. The 'instructions' should be a more detailed breakdown of the elements, style, angle, and mood described in the sentence.`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [{ text: userPrompt }] },
        config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    topic: {
                        type: Type.STRING,
                        description: 'A concise summary of the core subject.',
                    },
                    instructions: {
                        type: Type.STRING,
                        description: 'A detailed breakdown of elements, style, angle, and mood.',
                    },
                },
                required: ["topic", "instructions"],
            },
            thinkingConfig: { thinkingBudget: 0 },
        }
    });

    const rawText = response.text;
    if (!rawText) {
        throw new Error("Panggilan API gagal: Respons dari model kosong.");
    }
    
    try {
        const parsed = JSON.parse(rawText.trim());
        if (typeof parsed.topic === 'string' && typeof parsed.instructions === 'string') {
            return parsed;
        } else {
            throw new Error("Struktur JSON dari API valid, namun tidak sesuai skema yang diharapkan.");
        }
    } catch (e) {
        console.error("Gagal mem-parsing respons JSON dari model:", e);
        console.error("Respons mentah yang diterima:", rawText);
        throw new Error(`Gagal mem-parsing respons JSON dari model. Respons mentah: ${rawText}`);
    }
};

function buildPrompt(params: GeneratePromptsParams): Part[] {
    const { mode, topic, promptText, images, instructions } = params;
    
    let userPrompt = '';

    if (mode === Mode.ANCHORED) {
      const { anchor } = params;
      if (!anchor) {
          throw new Error("Anchor details are required for Anchored mode.");
      }

      const allowedVariations = [
          anchor.background && `Background: [${anchor.background}]`,
          anchor.lighting && `Lighting: [${anchor.lighting}]`,
          anchor.cameraAngle && `Camera angle: [${anchor.cameraAngle}]`,
          anchor.additionalElements && `Additional elements: [${anchor.additionalElements}] — must not distort or overlap the subject.`
      ].filter(Boolean).map(s => `- ${s}`).join('\n');

      const outputRequirements = [
          anchor.style && `Style: [${anchor.style}]`,
          anchor.aspectRatio && `Aspect ratio: [${anchor.aspectRatio}]`,
          anchor.resolution && `Resolution: [${anchor.resolution}]`,
          anchor.outputNotes && `Deliver final image with [${anchor.outputNotes}]`
      ].filter(Boolean).map(s => `- ${s}`).join('\n');

      const jsonPromptObject = {
        role: "prompt_engineer",
        goal: "Generate an anchored image prompt based on a reference image.",
        inputs: {
          topic: "YOUR_BRIEF_SUBJECT_DESCRIPTION_HERE",
          references: images.map(img => img.name),
          base_image: images.length > 0 ? images[0].name : ""
        },
        prompt_components: {
          main_subject_lock: {
            identity: "YOUR_BRIEF_FACTUAL_ANALYSIS_IN_ENGLISH",
            structure: "YOUR_BRIEF_FACTUAL_ANALYSIS_IN_ENGLISH",
            object_details: "YOUR_BRIEF_FACTUAL_ANALYSIS_IN_ENGLISH_OR_NA"
          },
          allowed_variations: {
            background: anchor.background,
            lighting: anchor.lighting,
            camera_angle: anchor.cameraAngle,
            additional_elements: anchor.additionalElements
          },
          output_requirements: {
            style: anchor.style,
            aspect_ratio: anchor.aspectRatio,
            resolution: anchor.resolution,
            notes: anchor.outputNotes
          },
          negative_prompt: "mutation, distortion, face change, logo change, wrong text, altered colors, inconsistent proportions, artifact, unrealistic skin, extra objects overlapping."
        },
        constraints: [
          "Subject must remain identical to the reference image.",
          "No mutation, no identity swap, no blending.",
          "Logos, text, and product colors must remain unchanged.",
          "Variations only affect environment, lighting, or mood."
        ],
        deliverable: {
          type: "prompt",
          format: "json",
          notes: "A structured JSON prompt for anchored image generation, detailing subject lock, variations, and output specifications."
        },
        version: "1.1.0"
      };
      
      const jsonPromptStructureString = JSON.stringify(jsonPromptObject, null, 2);


      userPrompt = `
You are a specialized prompt engineering assistant. Your task is to create a highly detailed "anchored" image prompt based on a reference image and user specifications. Your final output must be a JSON object with two keys: "text_prompt" and "json_prompt". The content of both prompts must be in English. The text prompt must be descriptive but concise, avoiding long lists of repetitive keywords.

**User Inputs:**
- **Mode:** ${mode}
- **Allowed Variations:**
${allowedVariations || 'None'}
- **Output Requirements:**
${outputRequirements || 'None'}
- **Image Reference:** The first uploaded image is the primary reference.

**Your Task:**
1.  Thoroughly analyze the PRIMARY reference image to lock the subject's identity.
2.  In English, create a "Main Subject Lock" section. Analyze the image and describe the subject's key features. **Your description for each point (Identity, Structure, etc.) must be very brief and factual, like a checklist. Use short phrases, not long sentences.** This is critical to keep the prompt focused.
3.  Combine your analysis with the user-provided "Allowed Variations" and "Output Requirements" to form the final text prompt.
4.  Adhere strictly to the \`text_prompt\` structure below, including the standard "Strict Rules" and "Negative Prompt".
5.  Format the complete result as a ready-to-use text prompt and place it in the "text_prompt" key.
6.  Create a JSON representation for the "json_prompt" key using the mandatory structure below. Populate the fields under \`prompt_components.main_subject_lock\` with your analysis and update \`inputs.topic\` with a brief English description of the main subject. The other fields are pre-filled with user data; do not change them.

**Mandatory \`text_prompt\` Structure:**

[IMAGE_REFERENCE]

Main Subject Lock:
The subject in the reference image is FIXED and must remain IDENTICAL across all generations.
- Identity: [YOUR BRIEF, FACTUAL ANALYSIS IN ENGLISH]
- Structure: [YOUR BRIEF, FACTUAL ANALYSIS IN ENGLISH]
- Object details (if product): [YOUR BRIEF, FACTUAL ANALYSIS IN ENGLISH]
Do not alter subject identity, proportions, logos, or colors.

Allowed Variations:
${allowedVariations}

Strict Rules:
- The subject from the reference must remain identical.
- No mutation, no identity swap, no blending.
- Logos, text, and product colors must remain unchanged.
- Variations only affect environment, lighting, or mood.

Negative Prompt:
mutation, distortion, face change, logo change, wrong text, altered colors, inconsistent proportions, artifact, unrealistic skin, extra objects overlapping.

Output Requirements:
${outputRequirements}

**Mandatory \`json_prompt\` Structure:**
\`\`\`json
${jsonPromptStructureString}
\`\`\`
`;
    } else {
        const basePrompt = mode === Mode.TOPIC_ONLY ? topic : promptText;
        userPrompt = `
Generate a single JSON object with two keys: "text_prompt" and "json_prompt". All content must be in English.

**Key Constraints (Follow Strictly):**
- The value for the "text_prompt" key **MUST NOT exceed 100 words.** This is a hard limit. Your entire response must be a single, valid JSON object, so be concise to avoid truncation. 
- The text prompt should be a descriptive sentence or paragraph, **not a long, repetitive list of keywords.**

**User Inputs to Analyze:**
- **Mode:** ${mode}
- **Topic/Base Prompt:** ${basePrompt}
- **Instructions:** ${instructions}
- **Image References:** ${images.length > 0 ? images.map(img => img.name).join(', ') : 'None'}

**Instructions for Generation:**
1.  **Synthesize a "goal"**: Based on all user inputs, determine the user's primary objective.
2.  **Create "text_prompt"**: Write a clear, human-readable prompt in English that accomplishes the synthesized "goal". **Remember the strict 100-word limit and avoid keyword stuffing.**
3.  **Create "json_prompt"**: Construct a valid JSON object matching the structure below. Use the synthesized "goal" and other information from the user inputs to populate the fields.

**Mandatory \`json_prompt\` Structure:**
\`\`\`json
{
  "role": "prompt_engineer",
  "goal": "YOUR_SYNTHESIZED_GOAL_HERE",
  "inputs": {
    "topic": "A_BRIEF_SUMMARY_OF_THE_TOPIC",
    "references": ["${images.map(img => img.name).join('", "')}"]
  },
  "constraints": ["YOUR_DEDUCED_CONSTRAINTS_HERE_AS_STRINGS"],
  "style": {
    "tone": "YOUR_DEDUCED_TONE_HERE",
    "persona": "YOUR_DEDUCED_PERSONA_HERE"
  },
  "deliverable": {
    "type": "prompt",
    "format": "text",
    "notes": "Generated based on user instructions."
  },
  "version": "1.0.0"
}
\`\`\`
`;
    }

    const parts: Part[] = [{ text: userPrompt }];
    
    // Attach images only if they are relevant for the selected mode
    if (mode === Mode.IMAGE_ONLY || mode === Mode.TEXT_IMAGE || mode === Mode.ANCHORED) {
      images.forEach(image => {
          parts.push({
              inlineData: {
                  mimeType: image.type,
                  data: image.base64,
              }
          });
      });
    }

    return parts;
}


export const generatePrompts = async (params: GeneratePromptsParams): Promise<{ text_prompt: string; json_prompt: object }> => {
    const promptParts = buildPrompt(params);
    const systemInstruction = "You are a JSON generation API. You will be given instructions and you must respond with a single, valid JSON object that conforms to the provided schema. Do not include any other text, markdown, or explanations in your response. Do not think out loud. Your entire output must be only the JSON object.";

    let response: GenerateContentResponse;
    try {
        response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: promptParts },
            config: {
                systemInstruction: systemInstruction,
                thinkingConfig: { thinkingBudget: 0 },
            }
        });
    } catch (apiError) {
        console.error("Panggilan Gemini API gagal (tahap network/request):", apiError);
        throw new Error(`Panggilan Gemini API gagal: ${apiError instanceof Error ? apiError.message : String(apiError)}`);
    }

    const rawText = response.text;
    if (!rawText) {
        throw new Error("Panggilan Gemini API gagal: Respons dari model kosong.");
    }

    try {
        let jsonString = rawText.trim();

        // Clean up markdown code blocks if they exist
        const jsonMatch = jsonString.match(/```(?:json)?\s*([\s\S]*?)\s*```/s);
        if (jsonMatch && jsonMatch[1]) {
            jsonString = jsonMatch[1].trim();
        }

        const parsed = JSON.parse(jsonString);
        
        if (typeof parsed.text_prompt === 'string' && typeof parsed.json_prompt === 'object' && parsed.json_prompt !== null) {
            return parsed;
        } else {
            throw new Error("Struktur JSON dari API valid, namun tidak sesuai skema yang diharapkan.");
        }
    } catch (parseError) {
        console.error("Gagal mem-parsing respons JSON dari model:", parseError);
        console.error("Respons mentah yang diterima:", rawText);
        const errorMessage = parseError instanceof Error ? parseError.message : String(parseError);
        throw new Error(`Gagal mem-parsing respons JSON dari model:\n${errorMessage}\nRespons mentah yang diterima:\n${rawText}`);
    }
};