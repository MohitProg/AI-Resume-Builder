import { z } from "zod";

export const MAX_ATS_FILE_MB = 5;
export const MAX_ATS_FILE_BYTES = MAX_ATS_FILE_MB * 1024 * 1024;

export const atsJobFieldsSchema = z.object({
  jobTitle: z
    .string()
    .trim()
    .max(120, "Target role must be 120 characters or fewer"),
  jobDescription: z
    .string()
    .trim()
    .max(20000, "Job description must be 20,000 characters or fewer")
    .refine(
      (value) => value.length === 0 || value.length >= 20,
      "Job description must be at least 20 characters (or leave it empty)",
    ),
});

export type AtsJobFields = z.infer<typeof atsJobFieldsSchema>;

export const getAtsJobFieldErrors = (
  values: AtsJobFields,
): Partial<Record<keyof AtsJobFields, string>> => {
  const result = atsJobFieldsSchema.safeParse(values);
  if (result.success) return {};
  const errors: Partial<Record<keyof AtsJobFields, string>> = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof AtsJobFields;
    if (key && !errors[key]) errors[key] = issue.message;
  }
  return errors;
};

export const validateAtsResumeFile = async (
  file: File | null | undefined,
): Promise<string | null> => {
  if (!file) return "Please choose a resume file to analyze (PDF or DOCX).";
  if (file.size === 0) return "The selected file is empty.";
  if (file.size > MAX_ATS_FILE_BYTES) {
    return `File is too large. Maximum size is ${MAX_ATS_FILE_MB} MB.`;
  }

  const name = file.name || "";
  const extension = name.slice(name.lastIndexOf(".")).toLowerCase();
  if (extension !== ".pdf" && extension !== ".docx") {
    return "Unsupported file type. Please upload a PDF (.pdf) or DOCX (.docx) resume.";
  }

  try {
    const headerBytes = new Uint8Array(await file.slice(0, 5).arrayBuffer());
    const header = Array.from(headerBytes)
      .map((byte) => String.fromCharCode(byte))
      .join("");

    if (extension === ".pdf" && header !== "%PDF-") {
      return "This file doesn't look like a valid PDF. Please upload a genuine PDF or DOCX file.";
    }
    if (extension === ".docx" && !header.startsWith("PK")) {
      return "This file doesn't look like a valid DOCX. Please upload a genuine PDF or DOCX file.";
    }
  } catch {
    return "Unable to read the selected file. Please choose it again.";
  }

  return null;
};

export const formatFileSize = (bytes: number) => {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};
