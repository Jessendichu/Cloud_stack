
import { GoogleGenAI } from "@google/genai";

// Per guidelines, API key is assumed to be available from process.env.API_KEY.
// The '!' non-null assertion is used based on this assumption.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const generateFileSummary = async (fileContent: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: fileContent,
      // FIX: Added systemInstruction to improve summary quality and consistency
      // as per @google/genai best practices. The prompt in `contents` is simplified
      // as the instruction provides the necessary context.
      config: {
        systemInstruction: "You are an expert summarizer. Provide a concise, one-sentence summary of the given text."
      }
    });
    
    // Per guidelines, response.text is the correct way to access the text output.
    return response.text.trim();
  } catch (error) {
    console.error('Error generating summary with Gemini:', error);
    throw new Error('Failed to generate file summary.');
  }
};
