import { GoogleGenerativeAI } from "@google/generative-ai";

const client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export const GeminiClient = async (prompt, modelName = "gemini-2.5-flash") => {
  const chosenModel = modelName || "gemini-2.5-flash";
  try {
    const model = client.getGenerativeModel({ model: chosenModel });
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error(`Error generating text with Gemini (${chosenModel}):`, error.message);
    if (chosenModel !== "gemini-2.5-flash") {
      try {
        console.log("Retrying generation with default model gemini-2.5-flash...");
        const fallback = client.getGenerativeModel({ model: "gemini-2.5-flash" });
        const result = await fallback.generateContent(prompt);
        return result.response.text();
      } catch (fallbackError) {
        console.error("Fallback generation also failed:", fallbackError.message);
      }
    }
    throw new Error("Failed to generate Resume with Gemini Due To High Demand");
  }
};


