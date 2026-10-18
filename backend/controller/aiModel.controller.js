import UserAiModel from "../models/userAiModel.model.js";

export const AVAILABLE_AI_MODELS = [
  {
    modelId: "gemini-2.5-flash",
    modelName: "Gemini 2.5 Flash",
    provider: "Google AI",
    badge: "Recommended · Free Tier",
    isFree: true,
    freeTierNote: "Free access via Google AI Studio API key",
    speed: "Ultra-Fast",
    description: "The primary high-efficiency model configured in the backend. Excellent for ATS parsing and full resume PDF generation.",
    intendedUse: "Best for end-to-end resume generation, one-page fitting, and layout formatting.",
  },
  {
    modelId: "gemini-2.0-flash",
    modelName: "Gemini 2.0 Flash",
    provider: "Google AI",
    badge: "Free Tier",
    isFree: true,
    freeTierNote: "Free access tier with generous rate limits",
    speed: "Ultra-Fast",
    description: "Next-gen flash model optimized for punchy action verbs, measurable bullet point synthesis, and quick iterations.",
    intendedUse: "Best for crafting impactful work experience bullet points and active achievements.",
  },
  {
    modelId: "gemini-1.5-flash",
    modelName: "Gemini 1.5 Flash",
    provider: "Google AI",
    badge: "Free Tier",
    isFree: true,
    freeTierNote: "Free tier access included with Gemini API",
    speed: "Fast",
    description: "Battle-tested, lightweight model ideal for grammar correction, skill categorization, and summary refinement.",
    intendedUse: "Best for skill taxonomy grouping, proofreading, and contact info normalization.",
  },
  {
    modelId: "gemini-1.5-pro",
    modelName: "Gemini 1.5 Pro",
    provider: "Google AI",
    badge: "Free Quota Tier",
    isFree: true,
    freeTierNote: "Free tier rate-limited quota on Google AI Studio",
    speed: "Standard",
    description: "High-reasoning flagship model suited for complex career transitions and deep job description alignment.",
    intendedUse: "Best for tailoring entire resumes against dense job requirements and executive summaries.",
  },
];

export const SaveUserAiModelPreference = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required to save model preference",
      });
    }

    const { modelId, modelName, provider, speed, isFree, description, intendedUse } = req.body;

    if (!modelId) {
      return res.status(400).json({
        success: false,
        message: "modelId is required",
      });
    }

    const matchedCatalog = AVAILABLE_AI_MODELS.find((m) => m.modelId === modelId);

    const updatedPreference = await UserAiModel.findOneAndUpdate(
      { userId },
      {
        modelId,
        modelName: modelName || matchedCatalog?.modelName || modelId,
        provider: provider || matchedCatalog?.provider || "Google AI",
        speed: speed || matchedCatalog?.speed || "Ultra-Fast",
        isFree: isFree !== undefined ? isFree : (matchedCatalog?.isFree ?? true),
        description: description || matchedCatalog?.description || "",
        intendedUse: intendedUse || matchedCatalog?.intendedUse || "",
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return res.status(200).json({
      success: true,
      message: "AI model preference saved and updated in database",
      data: updatedPreference,
    });
  } catch (error) {
    console.error("Error saving user AI model preference:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to save AI model preference",
    });
  }
};

export const GetUserAiModelPreference = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(200).json({
        success: true,
        message: "Default AI model returned (unauthenticated)",
        data: AVAILABLE_AI_MODELS[0],
      });
    }

    let preference = await UserAiModel.findOne({ userId });

    if (!preference) {
      preference = {
        userId,
        modelId: "gemini-2.5-flash",
        modelName: "Gemini 2.5 Flash",
        provider: "Google AI",
        speed: "Ultra-Fast",
        isFree: true,
        description: "The primary high-efficiency model configured in the backend.",
        intendedUse: "Best for end-to-end resume generation and layout formatting.",
      };
    }

    return res.status(200).json({
      success: true,
      message: "User AI model preference fetched successfully",
      data: preference,
    });
  } catch (error) {
    console.error("Error fetching user AI model preference:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch AI model preference",
    });
  }
};

export const GetAvailableAiModels = async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Available AI models fetched",
    data: AVAILABLE_AI_MODELS,
  });
};
