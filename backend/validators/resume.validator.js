import { z } from "zod";
import { AVAILABLE_AI_MODELS } from "../controller/aiModel.controller.js";
import { isValidHttpOrDomainUrl, optionalTrimmedString } from "./validation.js";

const ALLOWED_MODEL_IDS = AVAILABLE_AI_MODELS.map((model) => model.modelId);

const optionalYear = (label) =>
  z
    .string()
    .trim()
    .max(20, `${label} must be 20 characters or fewer`)
    .refine((value) => !value || /^(19|20)\d{2}$/.test(value), {
      message: `${label} must be a 4-digit year (for example, 2023)`,
    })
    .optional()
    .default("");

const isSimpleYear = (value) => /^(19|20)\d{2}$/.test(value || "");

export const personalInfoSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Full name is required")
    .max(120, "Full name must be 120 characters or fewer"),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .max(254, "Email must be 254 characters or fewer")
    .email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .min(1, "Phone number is required")
    .max(30, "Phone number must be 30 characters or fewer")
    .regex(/^[+()\-.\s\d]+$/, "Phone number can contain digits, spaces, and + ( ) - . only")
    .refine((value) => {
      const digits = value.replace(/\D/g, "");
      return digits.length >= 7 && digits.length <= 15;
    }, "Enter a valid phone number (7 to 15 digits)"),
  address: optionalTrimmedString(200, "Location"),
  linkedin: z
    .string()
    .trim()
    .max(200, "LinkedIn URL must be 200 characters or fewer")
    .refine(
      (value) =>
        !value ||
        /^(https?:\/\/)?(www\.)?linkedin\.com\/(in|pub)\/[^\s]+$/i.test(value),
      "Enter a valid LinkedIn profile URL",
    )
    .optional()
    .default(""),
  website: z
    .string()
    .trim()
    .max(200, "Website URL must be 200 characters or fewer")
    .refine(
      (value) => !value || isValidHttpOrDomainUrl(value),
      "Enter a valid website or portfolio URL",
    )
    .optional()
    .default(""),
  summary: z
    .string()
    .trim()
    .min(40, "Summary must be at least 40 characters")
    .max(3000, "Summary must be 3000 characters or fewer"),
});

export const educationItemSchema = z
  .object({
    id: z.string().trim().max(64, "Invalid entry id").optional().default(""),
    school: z
      .string()
      .trim()
      .min(1, "School name is required")
      .max(150, "School name must be 150 characters or fewer"),
    degree: z
      .string()
      .trim()
      .min(1, "Degree is required")
      .max(150, "Degree must be 150 characters or fewer"),
    field: optionalTrimmedString(120, "Field of study"),
    startYear: optionalYear("Start year"),
    endYear: optionalYear("End year"),
    grade: optionalTrimmedString(50, "Grade / CGPA"),
  })
  .superRefine((education, ctx) => {
    if (
      isSimpleYear(education.startYear) &&
      isSimpleYear(education.endYear) &&
      Number(education.endYear) < Number(education.startYear)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "End year cannot be earlier than start year",
        path: ["endYear"],
      });
    }
  });

export const educationArraySchema = z
  .array(educationItemSchema)
  .min(1, "At least one education record is required")
  .max(10, "You can add up to 10 education records");

export const experienceItemSchema = z
  .object({
    id: z.string().trim().max(64, "Invalid entry id").optional().default(""),
    company: z
      .string()
      .trim()
      .min(1, "Company name is required")
      .max(150, "Company name must be 150 characters or fewer"),
    role: z
      .string()
      .trim()
      .min(1, "Job title is required")
      .max(150, "Job title must be 150 characters or fewer"),
    startDate: optionalTrimmedString(40, "Start date"),
    endDate: optionalTrimmedString(40, "End date"),
    current: z.boolean().optional().default(false),
    description: optionalTrimmedString(5000, "Description"),
  })
  .superRefine((experience, ctx) => {
    if (
      !experience.current &&
      isSimpleYear(experience.startDate) &&
      isSimpleYear(experience.endDate) &&
      Number(experience.endDate) < Number(experience.startDate)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "End date cannot be earlier than start date",
        path: ["endDate"],
      });
    }
  });

export const experienceArraySchema = z
  .array(experienceItemSchema)
  .max(10, "You can add up to 10 experience entries");

export const skillsSchema = z
  .record(
    z.string().trim().min(1, "Skill category is required").max(60, "Skill category must be 60 characters or fewer"),
    z
      .array(
        z
          .string()
          .trim()
          .min(1, "Skill cannot be empty")
          .max(150, "Skill must be 80 characters or fewer"),
      )
      .max(50, "You can add up to 50 skills per category"),
  )
  .refine(
    (skills) =>
      Object.keys(skills).length > 0 &&
      Object.values(skills).some((items) => items.length > 0),
    { message: "Add at least one skill" },
  );

export const projectSchema = z.object({
  id: z.string().trim().max(64, "Invalid entry id").optional().default(""),
  name: z
    .string()
    .trim()
    .min(1, "Project name is required")
    .max(150, "Project name must be 150 characters or fewer"),
  description: optionalTrimmedString(3000, "Description"),
  link: z
    .string()
    .trim()
    .max(300, "Project link must be 300 characters or fewer")
    .refine(
      (value) => !value || isValidHttpOrDomainUrl(value),
      "Enter a valid project URL",
    )
    .optional()
    .default(""),
  tech: optionalTrimmedString(300, "Technologies used"),
});

export const projectsArraySchema = z
  .array(projectSchema)
  .max(10, "You can add up to 10 projects");

export const resumePayloadSchema = z.object({
  personal: personalInfoSchema,
  education: educationArraySchema,
  experience: experienceArraySchema,
  skills: skillsSchema,
  projects: projectsArraySchema,
  customprompt: optionalTrimmedString(8000, "Custom instructions"),
  template: z
    .string()
    .trim()
    .min(1, "Resume template is required")
    .max(100, "Resume template must be 100 characters or fewer")
    .optional()
    .default("modern-amber"),
  model: z
    .string()
    .trim()
    .max(60, "AI model name is too long")
    .refine((value) => ALLOWED_MODEL_IDS.includes(value), "Unsupported AI model")
    .optional(),
});

export const parseResumeTextSchema = z.object({
  resumeText: z
    .string()
    .trim()
    .min(30, "Resume text must be at least 30 characters")
    .max(20000, "Resume text must be 20,000 characters or fewer"),
});
