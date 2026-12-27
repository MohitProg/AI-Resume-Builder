import { z } from "zod";
import { optionalTrimmedString } from "./validation.js";

const hexColor = (label) =>
  z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, `${label} must be a 6-digit hex color like #d97706`);

export const createTemplateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Template name must be at least 3 characters")
    .max(80, "Template name must be 80 characters or fewer"),
  category: z
    .enum(["General", "Tech", "Executive", "Creative", "Academic", "Custom"], {
      errorMap: () => ({ message: "Choose a valid template category" }),
    })
    .optional()
    .default("Custom"),
  badge: optionalTrimmedString(60, "Badge"),
  atsScore: z
    .number({ invalid_type_error: "ATS score must be a number" })
    .int("ATS score must be a whole number")
    .min(0, "ATS score must be between 0 and 100")
    .max(100, "ATS score must be between 0 and 100")
    .optional()
    .default(98),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(500, "Description must be 500 characters or fewer"),
  recommendedFor: optionalTrimmedString(200, "Recommended for"),
  accentColor: hexColor("Accent color").optional().default("#d97706"),
  secondaryColor: hexColor("Secondary color").optional().default("#78350f"),
  fontHeading: optionalTrimmedString(100, "Heading font"),
  fontBody: optionalTrimmedString(100, "Body font"),
  features: z
    .array(z.string().trim().min(1, "Feature cannot be empty").max(160, "Feature must be 160 characters or fewer"))
    .max(10, "You can add up to 10 features")
    .optional()
    .default([]),
  aiPromptInstructions: z
    .string()
    .trim()
    .min(20, "Design instructions must be at least 20 characters")
    .max(8000, "Design instructions must be 8000 characters or fewer"),
});
