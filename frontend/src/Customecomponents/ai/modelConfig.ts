export interface AiModelOption {
  id: string;
  name: string;
  provider: string;
  badge: string;
  isFree: boolean;
  freeTierNote: string;
  speed: "Ultra-Fast" | "Fast" | "Standard";
  description: string;
  intendedUse: string;
  strengths: string[];
}

export const VERIFIED_AI_MODELS: AiModelOption[] = [
  {
    id: "gemini-2.5-flash",
    name: "Gemini 2.5 Flash",
    provider: "Google AI",
    badge: "Recommended · Free Tier",
    isFree: true,
    freeTierNote: "Free access via Google AI Studio API key (configured in backend)",
    speed: "Ultra-Fast",
    description: "The primary high-efficiency model configured in the backend. Excellent for ATS parsing and full resume PDF generation.",
    intendedUse: "Best for end-to-end resume generation, one-page fitting, and layout formatting.",
    strengths: ["Ultra-fast ~1s generation", "Strict adherence to negative constraints", "High ATS compatibility"]
  },
  {
    id: "gemini-2.0-flash",
    name: "Gemini 2.0 Flash",
    provider: "Google AI",
    badge: "Free Tier",
    isFree: true,
    freeTierNote: "Free access tier with generous rate limits",
    speed: "Ultra-Fast",
    description: "Next-gen flash model optimized for punchy action verbs, measurable bullet point synthesis, and quick iterations.",
    intendedUse: "Best for crafting impactful work experience bullet points and active achievements.",
    strengths: ["Punchy executive language", "Action verbs (Led, Spearheaded, Architected)", "Zero fluff"]
  },
  {
    id: "gemini-1.5-flash",
    name: "Gemini 1.5 Flash",
    provider: "Google AI",
    badge: "Free Tier",
    isFree: true,
    freeTierNote: "Free tier access included with Gemini API",
    speed: "Fast",
    description: "Battle-tested, lightweight model ideal for grammar correction, skill categorization, and summary refinement.",
    intendedUse: "Best for skill taxonomy grouping, proofreading, and contact info normalization.",
    strengths: ["Consistent categorization", "Grammar correction", "Low latency"]
  },
  {
    id: "gemini-1.5-pro",
    name: "Gemini 1.5 Pro",
    provider: "Google AI",
    badge: "Free Quota Tier",
    isFree: true,
    freeTierNote: "Free tier rate-limited quota (2 RPM on Google AI Studio)",
    speed: "Standard",
    description: "High-reasoning flagship model suited for complex career transitions and deep job description alignment.",
    intendedUse: "Best for tailoring entire resumes against dense job requirements and executive summaries.",
    strengths: ["Deep keyword alignment", "Executive narrative synthesis", "Complex career transition framing"]
  }
];

export const DEFAULT_AI_MODEL_ID = "gemini-2.5-flash";

export const isValidAiModelId = (
  id?: string | null,
): id is string => {
  return Boolean(id && VERIFIED_AI_MODELS.some((m) => m.id === id));
};

export const getSelectedAiModel = (id?: string): AiModelOption => {
  return VERIFIED_AI_MODELS.find((m) => m.id === id) || VERIFIED_AI_MODELS[0];
};
