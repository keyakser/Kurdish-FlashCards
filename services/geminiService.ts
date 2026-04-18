
import { GoogleGenAI, Type } from "@google/genai";
import { Flashcard, Dialect } from "../types";

// The API Key MUST be in process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateFlashcards = async (topic: string, dialect: Dialect = 'kurmanji'): Promise<Omit<Flashcard, 'id' | 'isFavorite' | 'createdAt' | 'topic'>[]> => {
  try {
    let dialectInstruction = "";
    
    switch (dialect) {
        case 'sorani':
            dialectInstruction = `The target dialect is **Sorani Kurdish**. 
            CRITICAL: The 'kurdishWord' and 'kurdishSentence' MUST be written in the **Central Kurdish (Sorani) Arabic script**. 
            You MUST provide the Latin alphabet pronunciation in the 'kurdishWordTransliteration' and 'kurdishSentenceTransliteration' fields.`;
            break;
        case 'zazaki':
            dialectInstruction = `The target dialect is **Zazaki (Kırdkî)**. 
            Use standard **Vate** orthography. 
            The 'kurdishWord' and 'kurdishSentence' should be in Latin script. Transliteration fields can be left empty or null.`;
            break;
        case 'kurmanji':
        default:
            dialectInstruction = `The target dialect is **Kurmanji Kurdish**. 
            Use Bedirxan Latin script. Ensure correct grammar. Transliteration fields can be left empty or null.`;
            break;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate a vocabulary list for the topic or word: "${topic}".
      
      I need exactly 10 items.
      ${dialectInstruction}
      
      CRITICAL INSTRUCTION: Detect the language of the user's input topic. 
      1. Identify the input language (e.g., if "Katze", language is German. If "Fruits", language is English).
      2. Provide ALL translations in that identified language.
      
      For each item, provide:
      1. The Word in the target dialect.
      2. The Transliteration (Latin script) if the dialect is Sorani.
      3. The translation of the word (in the DETECTED INPUT LANGUAGE).
      4. A simple, beginner-friendly sample sentence in the target dialect.
      5. The Transliteration of the sentence (Latin script) if the dialect is Sorani.
      6. The translation of that sample sentence (in the DETECTED INPUT LANGUAGE).
      
      Do NOT default to English unless the input is English.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              kurdishWord: { type: Type.STRING },
              kurdishWordTransliteration: { type: Type.STRING, nullable: true },
              translation: { type: Type.STRING, description: "Translation in the detected input language" },
              kurdishSentence: { type: Type.STRING, description: "Simple example sentence in target dialect" },
              kurdishSentenceTransliteration: { type: Type.STRING, nullable: true },
              sentenceTranslation: { type: Type.STRING, description: "Translation of the example sentence" }
            },
            required: ["kurdishWord", "translation", "kurdishSentence", "sentenceTranslation"]
          }
        }
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text);
      return data;
    }
    throw new Error("No data returned from Gemini");

  } catch (error) {
    console.error("Error generating flashcards:", error);
    throw error;
  }
};

export const generateIllustration = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image', 
      contents: prompt,
    });
    
    if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData && part.inlineData.data) {
                 return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            }
        }
    }
    throw new Error("No image generated");
  } catch (error) {
    console.error("Error generating illustration:", error);
    throw error;
  }
};
