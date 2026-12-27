import { z } from "zod";

/**
 * Converts a ZodError into a flat, field-specific error map.
 * Nested paths such as education.0.school are preserved for the client.
 */
export const getFieldErrors = (error) => {
  const fieldErrors = {};

  for (const issue of error.issues || []) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "form";
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }

  return fieldErrors;
};

export const validationErrorResponse = (res, error, message = "Please fix the highlighted fields.") => {
  const fieldErrors = getFieldErrors(error);
  const firstMessage = Object.values(fieldErrors)[0];

  return res.status(400).json({
    success: false,
    message: message || firstMessage,
    fieldErrors,
  });
};

export const isValidHttpOrDomainUrl = (value) => {
  if (!value) return true;
  const trimmed = value.trim();
  if (/\s/.test(trimmed)) return false;

  try {
    const url = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
    return Boolean(url.hostname && url.hostname.includes("."));
  } catch {
    return false;
  }
};

export const optionalTrimmedString = (max, label = "Field") =>
  z
    .string()
    .trim()
    .max(max, `${label} must be ${max} characters or fewer`)
    .optional()
    .default("");
