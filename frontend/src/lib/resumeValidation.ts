import { z } from "zod";
import type {
  Education,
  Experience,
  PersonalInfo,
  Project,
  Skills,
} from "@/types/interface";

/**
 * Shared client-side validation schemas. They intentionally mirror the
 * server-side Zod schemas in backend/validators/resume.validator.js so users
 * get immediate field-specific feedback, while the server remains the source
 * of truth.
 */

const isValidHttpOrDomainUrl = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (/\s/.test(trimmed)) return false;
  try {
    const url = new URL(
      /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`,
    );
    return Boolean(url.hostname && url.hostname.includes("."));
  } catch {
    return false;
  }
};

const optionalYear = (label: string) =>
  z
    .string()
    .trim()
    .max(20, `${label} must be 20 characters or fewer`)
    .refine((value) => !value || /^(19|20)\d{2}$/.test(value), {
      message: `${label} must be a 4-digit year (for example, 2023)`,
    });

const isSimpleYear = (value: string) => /^(19|20)\d{2}$/.test(value || "");

const optionalString = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be ${max} characters or fewer`);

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
    .email("Invalid email address"),
  phone: z
    .string()
    .trim()
    .min(1, "Phone number is required")
    .max(30, "Phone number must be 30 characters or fewer")
    .regex(
      /^[+()\-.\s\d]+$/,
      "Phone number can contain digits, spaces, and + ( ) - . only",
    )
    .refine((value) => {
      const digits = value.replace(/\D/g, "");
      return digits.length >= 7 && digits.length <= 15;
    }, "Enter a valid phone number (7 to 15 digits)"),
  address: optionalString(200, "Location"),
  linkedin: z
    .string()
    .trim()
    .max(200, "LinkedIn URL must be 200 characters or fewer")
    .refine(
      (value) =>
        !value ||
        /^(https?:\/\/)?(www\.)?linkedin\.com\/(in|pub)\/[^\s]+$/i.test(value),
      "Enter a valid LinkedIn profile URL",
    ),
  website: z
    .string()
    .trim()
    .max(200, "Website URL must be 200 characters or fewer")
    .refine(
      (value) => !value || isValidHttpOrDomainUrl(value),
      "Enter a valid website or portfolio URL",
    ),
  summary: z
    .string()
    .trim()
    .min(40, "Summary must be at least 40 characters")
    .max(3000, "Summary must be 3000 characters or fewer"),
});

export const educationSchema = z
  .object({
    id: z.string(),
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
    field: optionalString(120, "Field of study"),
    startYear: optionalYear("Start year"),
    endYear: optionalYear("End year"),
    grade: optionalString(50, "Grade / CGPA"),
  })
  .superRefine((education, ctx) => {
    if (
      isSimpleYear(education.startYear) &&
      isSimpleYear(education.endYear) &&
      Number(education.endYear) < Number(education.startYear)
    ) {
      ctx.addIssue({
        code: "custom",
        message: "End year cannot be earlier than start year",
        path: ["endYear"],
      });
    }
  });

export const educationArraySchema = z
  .array(educationSchema)
  .min(1, "At least one education record is required")
  .max(10, "You can add up to 10 education records");

export const experienceSchema = z
  .object({
    id: z.string(),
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
    startDate: optionalString(40, "Start date"),
    endDate: optionalString(40, "End date"),
    current: z.boolean(),
    description: optionalString(5000, "Description"),
  })
  .superRefine((experience, ctx) => {
    if (
      !experience.current &&
      isSimpleYear(experience.startDate) &&
      isSimpleYear(experience.endDate) &&
      Number(experience.endDate) < Number(experience.startDate)
    ) {
      ctx.addIssue({
        code: "custom",
        message: "End date cannot be earlier than start date",
        path: ["endDate"],
      });
    }
  });

export const experienceArraySchema = z
  .array(experienceSchema)
  .max(10, "You can add up to 10 experience entries");

export const skillsSchema = z
  .record(
    z
      .string()
      .trim()
      .min(1, "Skill category is required")
      .max(60, "Skill category must be 60 characters or fewer"),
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
  id: z.string(),
  name: z
    .string()
    .trim()
    .min(1, "Project name is required")
    .max(150, "Project name must be 150 characters or fewer"),
  description: optionalString(3000, "Description"),
  link: z
    .string()
    .trim()
    .max(300, "Project link must be 300 characters or fewer")
    .refine(
      (value) => !value || isValidHttpOrDomainUrl(value),
      "Enter a valid project URL",
    ),
  tech: optionalString(300, "Technologies used"),
});

export const projectsArraySchema = z
  .array(projectSchema)
  .max(10, "You can add up to 10 projects");

/**
 * Converts Zod issues to the flat field map used by the builder UI.
 * Array item fields become "0.school", "1.endYear", etc.
 */
export const zodIssuesToFieldErrors = (
  issues: z.ZodIssue[],
): Record<string, string> => {
  const fieldErrors: Record<string, string> = {};
  for (const issue of issues) {
    let key = issue.path.length === 0 ? "errormessage" : issue.path.join(".");
    if (key === "skills") key = "errormessage";
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
};

export const getZodFieldErrors = (
  result: z.ZodSafeParseResult<unknown>,
): Record<string, string> =>
  result.success ? {} : zodIssuesToFieldErrors(result.error.issues);

export interface BuilderValidationInput {
  personal: PersonalInfo;
  education: Education[];
  experience: Experience[];
  skills: Skills;
  projects: Project[];
}

export interface BuilderValidationFailure {
  step: number;
  errors: Record<string, string>;
  message: string;
}

const buildValidationSections = (data: BuilderValidationInput) => [
  {
    step: 0,
    schema: personalInfoSchema as z.ZodType,
    value: data.personal,
    fallback: "Please complete your personal info before continuing.",
  },
  {
    step: 1,
    schema: educationArraySchema as z.ZodType,
    value: data.education,
    fallback: "Please complete your education before continuing.",
  },
  {
    step: 2,
    schema: experienceArraySchema as z.ZodType,
    value: data.experience,
    fallback: "Please fix your experience entries before continuing.",
  },
  {
    step: 3,
    schema: skillsSchema as z.ZodType,
    value: data.skills,
    fallback: "Please add at least one skill before continuing.",
  },
  {
    step: 4,
    schema: projectsArraySchema as z.ZodType,
    value: data.projects,
    fallback: "Please fix your project entries before continuing.",
  },
];

const validateSection = (section: {
  step: number;
  schema: z.ZodType;
  value: unknown;
  fallback: string;
}): BuilderValidationFailure | null => {
  const result = section.schema.safeParse(section.value);
  if (result.success) return null;
  const errors = zodIssuesToFieldErrors(result.error.issues);
  const firstMessage = errors[Object.keys(errors)[0]] || section.fallback;
  return {
    step: section.step,
    errors,
    message: firstMessage,
  };
};

export const validateBuilderStep = (
  step: number,
  data: BuilderValidationInput,
): BuilderValidationFailure | null => {
  const section = buildValidationSections(data).find(
    (item) => item.step === step,
  );
  return section ? validateSection(section) : null;
};

export const validateBuilderSections = (
  data: BuilderValidationInput,
): BuilderValidationFailure | null => {
  for (const section of buildValidationSections(data)) {
    const failure = validateSection(section);
    if (failure) return failure;
  }
  return null;
};
