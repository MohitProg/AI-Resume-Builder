import { z } from "zod";

export const optionalJobDescription = z
  .string()
  .trim()
  .max(20000, "Job description must be 20,000 characters or fewer")
  .refine(
    (value) => value.length === 0 || value.length >= 20,
    "Job description must be at least 20 characters (or leave it empty)",
  );

export const optionalJobTitle = z
  .string()
  .trim()
  .max(120, "Target role must be 120 characters or fewer");

export const analyzeAtsSchema = z.object({
  jobDescription: optionalJobDescription.optional().default(""),
  jobTitle: optionalJobTitle.optional().default(""),
});

export const reanalyzeAtsSchema = z.object({
  jobDescription: optionalJobDescription.optional(),
  jobTitle: optionalJobTitle.optional(),
});
