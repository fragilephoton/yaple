import { GoogleGenAI, Type } from "@google/genai";
import { Category, Topic } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateTopics(category: Category, count: number = 3): Promise<Topic[]> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate ${count} unique and engaging speech topics for the category: ${category}. 
    Each topic should include a title, a brief description of the angle, a difficulty level (Easy, Medium, Hard), and 3 key points to consider.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            category: { type: Type.STRING },
            difficulty: { type: Type.STRING },
            pointsToConsider: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["title", "description", "category", "difficulty", "pointsToConsider"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text || "[]");
  } catch (e) {
    console.error("Failed to parse topics", e);
    return [];
  }
}
