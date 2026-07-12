import { GoogleGenerativeAI } from "@google/generative-ai";




console.log("Google API Key:", process.env.GEMINI_API_KEY);

const client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY); // ✅ pass key directly

export const GeminiClient = async (prompt) => {
  try {
    const model = client.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(prompt);
    return result.response.text(); // ✅ also add .text() here
  } catch (error) {
    console.error("Error generating text with Gemini:", error);
    throw new Error("Failed to generate Resume with Gemini Due To High Demand");
  }
};

