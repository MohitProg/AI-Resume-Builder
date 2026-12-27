import { pdfjs } from "react-pdf";
import type {
  PersonalInfo,
  Education,
  Experience,
  Project,
  Skills,
} from "@/types/interface";

// Setup worker with reliable fallback
if (typeof window !== "undefined" && !pdfjs.GlobalWorkerOptions.workerSrc) {
  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version || "4.4.168"}/build/pdf.worker.min.mjs`;
}

export interface ExtractedResumeData {
  personal: PersonalInfo;
  education: Education[];
  experience: Experience[];
  skills: Skills;
  projects: Project[];
}

export const uid = () => Math.random().toString(36).slice(2, 8);

const asTrimmedString = (value: unknown) =>
  value === null || value === undefined ? "" : String(value).trim();

const toDescriptionString = (value: unknown) => {
  if (Array.isArray(value)) {
    return value
      .map((item) => asTrimmedString(item))
      .filter(Boolean)
      .join("\n");
  }
  return asTrimmedString(value);
};

const SKILL_CATEGORIES = [
  "Technical Skills",
  "Tools & Technologies",
  "Soft Skills",
  "Languages",
  "Certifications",
] as const;

const SKILL_ALIASES: Record<(typeof SKILL_CATEGORIES)[number], string[]> = {
  "Technical Skills": ["Technical Skills", "technical", "technicalSkills"],
  "Tools & Technologies": [
    "Tools & Technologies",
    "tools",
    "toolsAndTechnologies",
    "technologies",
  ],
  "Soft Skills": ["Soft Skills", "soft", "softSkills"],
  Languages: ["Languages", "languages"],
  Certifications: ["Certifications", "certifications"],
};

/**
 * Normalizes any parsed JSON (from the backend AI parser or the local
 * heuristic parser) into the strict types expected by the editor.
 *
 * IMPORTANT: This function never invents candidate details. Missing fields are
 * kept empty so the user can fill them in and validation can flag them.
 */
export function normalizeExtractedResume(data: any): ExtractedResumeData {
  const p = data?.personal || {};
  const personal: PersonalInfo = {
    fullName: asTrimmedString(p.fullName),
    email: asTrimmedString(p.email),
    phone: asTrimmedString(p.phone),
    address: asTrimmedString(p.address),
    linkedin: asTrimmedString(p.linkedin),
    website: asTrimmedString(p.website),
    summary: asTrimmedString(p.summary),
  };

  const rawEdu = Array.isArray(data?.education) ? data.education : [];
  const education: Education[] = rawEdu
    .map((e: any) => ({
      id: asTrimmedString(e?.id) || uid(),
      school: asTrimmedString(e?.school),
      degree: asTrimmedString(e?.degree),
      field: asTrimmedString(e?.field),
      startYear: asTrimmedString(e?.startYear),
      endYear: asTrimmedString(e?.endYear),
      grade: asTrimmedString(e?.grade),
    }))
    .filter(
      (e: Education) =>
        e.school || e.degree || e.field || e.startYear || e.endYear || e.grade,
    );

  const rawExp = Array.isArray(data?.experience) ? data.experience : [];
  const experience: Experience[] = rawExp
    .map((e: any) => {
      const description = toDescriptionString(e?.description);
      const endDate = asTrimmedString(e?.endDate);
      return {
        id: asTrimmedString(e?.id) || uid(),
        company: asTrimmedString(e?.company),
        role: asTrimmedString(e?.role),
        startDate: asTrimmedString(e?.startDate),
        endDate,
        current: Boolean(e?.current || /present|current/i.test(endDate)),
        description,
      };
    })
    .filter(
      (e: Experience) =>
        e.company || e.role || e.startDate || e.endDate || e.description,
    );

  const rawSkills =
    data?.skills && typeof data.skills === "object" ? data.skills : {};
  const skills: Skills = {};
  for (const category of SKILL_CATEGORIES) {
    const candidates = SKILL_ALIASES[category];
    const matchedKey = candidates.find((key) =>
      Object.prototype.hasOwnProperty.call(rawSkills, key),
    );
    const rawValue = matchedKey ? rawSkills[matchedKey] : undefined;
    const values = Array.isArray(rawValue)
      ? rawValue
      : typeof rawValue === "string"
        ? rawValue.split(/[,;\n|]+/)
        : [];
    const cleaned = Array.from(
      new Set(
        values
          .map((item: unknown) => asTrimmedString(item))
          .filter(Boolean),
      ),
    );
    if (cleaned.length > 0) {
      skills[category] = cleaned;
    }
  }

  const rawProj = Array.isArray(data?.projects) ? data.projects : [];
  const projects: Project[] = rawProj
    .map((p: any) => ({
      id: asTrimmedString(p?.id) || uid(),
      name: asTrimmedString(p?.name),
      description: toDescriptionString(p?.description),
      link: asTrimmedString(p?.link),
      tech: asTrimmedString(p?.tech),
    }))
    .filter((p: Project) => p.name || p.description || p.link || p.tech);

  return { personal, education, experience, skills, projects };
}

/**
 * Extract plain text from an uploaded PDF file using pdf.js.
 * No binary fallback is used because decoding compressed PDF bytes produces
 * garbage text that would lead to fabricated or incorrect resume fields.
 */
export async function extractTextFromPdf(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();

  try {
    const loadingTask = pdfjs.getDocument({
      data: new Uint8Array(arrayBuffer),
      useSystemFonts: true,
      isEvalSupported: false,
    });
    const pdf = await loadingTask.promise;

    let fullText = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageStrings = textContent.items
        .map((item: any) => ("str" in item ? item.str || "" : ""))
        .filter(Boolean)
        .join(" ");
      fullText += pageStrings + "\n\n";
    }

    if (fullText.replace(/[^A-Za-z0-9]/g, "").length > 20) {
      return fullText;
    }
  } catch (err) {
    console.warn("pdf.js text extraction failed:", err);
  }

  throw new Error(
    "Unable to extract readable text from this PDF. It may be scanned or image-based. Please copy and paste the text into the Paste Text tab instead.",
  );
}

type SectionKey =
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "projects"
  | "certifications";

const SECTION_HEADING_PATTERNS: Array<{ key: SectionKey; pattern: RegExp }> = [
  {
    key: "summary",
    pattern:
      /^(?:professional\s+|career\s+|executive\s+)?(?:summary|profile|objective|about\s+me)$/i,
  },
  {
    key: "experience",
    pattern:
      /^(?:(?:work|professional|relevant|employment)\s+)?(?:experience|history)$/i,
  },
  { key: "education", pattern: /^(?:education|academics|academic\s+background)$/i },
  {
    key: "skills",
    pattern:
      /^(?:(?:technical|core|professional|key|soft)\s+)?(?:skills|competencies|proficiencies)(?:\s*(?:&|and|\/)\s*(?:tools|technologies|abilities))?$/i,
  },
  {
    key: "projects",
    pattern: /^(?:(?:personal|academic|key|selected|side)\s+)?(?:projects?|portfolio)$/i,
  },
  {
    key: "certifications",
    pattern:
      /^(?:certifications?|licenses?|certificates?|courses?)(?:\s*(?:&|and|\/)\s*(?:licenses?|certifications?|training|courses?))?$/i,
  },
];

const detectSectionHeading = (line: string): SectionKey | null => {
  const candidate = line
    .replace(/^[#*\-–—\s]+/, "")
    .replace(/[:：]+$/, "")
    .trim();
  if (!candidate || candidate.length > 60) return null;
  for (const entry of SECTION_HEADING_PATTERNS) {
    if (entry.pattern.test(candidate)) return entry.key;
  }
  return null;
};

const EMAIL_REGEX = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,7}\b/;
const URL_REGEX = /(?:https?:\/\/|www\.)[^\s|,;()]+|(?:linkedin\.com|github\.com)\/[^\s|,;()]+/i;
const MONTH_YEAR =
  /(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s*,?\s*(?:19|20)\d{2}/i;
const DATE_RANGE_REGEX =
  /((?:(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s*,?\s*)?(?:19|20)\d{2})\s*(?:-|–|—|to)\s*((?:(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s*,?\s*)?(?:19|20)\d{2}|present|current)/i;

const cleanupContactLine = (line: string) =>
  line
    .replace(new RegExp(EMAIL_REGEX.source, "gi"), " ")
    .replace(new RegExp(URL_REGEX.source, "gi"), " ")
    .replace(/(?:linkedin\.com|github\.com)\/[^\s|,;()]+/gi, " ")
    .replace(/\+?\d[\d().\-\s]{6,}\d/g, " ")
    .replace(/\s{2,}/g, " ")
    .replace(/^[|•·,\-–—\s]+|[|•·,\-–—\s]+$/g, "")
    .trim();

const extractContact = (lines: string[]) => {
  const text = lines.join("\n");
  const emailMatch = text.match(EMAIL_REGEX);
  const email = emailMatch ? emailMatch[0] : "";

  let phone = "";
  const phoneRegex =
    /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)[\s.-]?|\d{2,4}[\s.-])\d{3,4}[\s.-]?\d{3,4}|\b\d{10}\b/g;
  let match;
  while ((match = phoneRegex.exec(text)) !== null) {
    const candidate = match[0].trim();
    const digits = candidate.replace(/\D/g, "");
    if (digits.length >= 7 && digits.length <= 15) {
      phone = candidate;
      break;
    }
  }

  const linkedinMatch = text.match(
    /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/(?:in|pub)\/[A-Za-z0-9_%.-]+/i,
  );
  const linkedin = linkedinMatch ? linkedinMatch[0] : "";

  const withoutEmail = text.replace(new RegExp(EMAIL_REGEX.source, "gi"), " ");
  const withoutUrls = withoutEmail.replace(
    /(?:https?:\/\/|www\.)[^\s|,;()]+|(?:linkedin\.com|github\.com)\/[^\s|,;()]+/gi,
    " ",
  );
  const websiteMatch = withoutUrls.match(URL_REGEX);
  let website = "";
  if (websiteMatch) {
    website = websiteMatch[0].replace(/[.,;]+$/, "");
  } else {
    const githubMatch = withoutEmail.match(
      /(?:https?:\/\/)?(?:www\.)?github\.com\/[A-Za-z0-9_.-]+/i,
    );
    if (githubMatch && !linkedin) website = githubMatch[0];
  }

  let address = "";
  for (const rawLine of lines.slice(0, 10)) {
    const line = cleanupContactLine(rawLine);
    if (!line || line.length > 90) continue;
    const cityState = line.match(
      /\b([A-Z][A-Za-z.'-]+(?:\s+[A-Z][A-Za-z.'-]+){0,2}),\s*(?:(?:[A-Z]{2})(?![A-Za-z])|India|Canada|United States|USA|UK|United Kingdom|Australia|Germany|France|Singapore|United Arab Emirates|UAE|Remote)\b/,
    );
    if (cityState) {
      address = cityState[0].trim();
      break;
    }
    if (/^remote(?:\s*\([^)]+\))?$/i.test(line)) {
      address = line;
      break;
    }
  }

  let fullName = "";
  for (const rawLine of lines.slice(0, 8)) {
    // Prefer the part before a contact separator such as "Name | email | phone".
    const firstSegment = rawLine.split(/[|•·]/)[0]?.trim() || "";
    const cleaned = cleanupContactLine(firstSegment);
    if (
      !cleaned ||
      cleaned.length < 2 ||
      cleaned.length > 55 ||
      /@|https?:|www\.|linkedin|github|\.(?:com|io|dev|net|org)\b/i.test(cleaned)
    ) {
      continue;
    }
    if (detectSectionHeading(cleaned)) continue;
    if (/^(resume|curriculum vitae|cv)\b/i.test(cleaned)) continue;
    if (/[0-9]{2,}/.test(cleaned.replace(/\b(?:19|20)\d{2}\b/g, ""))) continue;
    const words = cleaned.split(/\s+/).filter(Boolean);
    if (
      words.length >= 1 &&
      words.length <= 6 &&
      /^[A-Za-z\u00C0-\u024F.'\- ]+$/.test(cleaned)
    ) {
      fullName = cleaned;
      break;
    }
  }

  return { fullName, email, phone, address, linkedin, website };
};

type ParsedSections = Record<SectionKey, string[]> & { headerLines: string[] };

const splitIntoSections = (lines: string[]): ParsedSections => {
  const sections: ParsedSections = {
    headerLines: [],
    summary: [],
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
  };
  let currentKey: SectionKey | null = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    let headingKey = detectSectionHeading(line);
    let inline = "";
    if (!headingKey) {
      const colonIndex = line.search(/[:：]/);
      if (colonIndex > 0) {
        const left = line.slice(0, colonIndex);
        const right = line.slice(colonIndex + 1).trim();
        const possible = detectSectionHeading(left);
        if (possible && left.length <= 45) {
          headingKey = possible;
          inline = right;
        }
      }
    }

    if (headingKey) {
      currentKey = headingKey;
      if (inline) sections[headingKey].push(inline);
      continue;
    }

    if (currentKey) {
      sections[currentKey].push(line);
    } else {
      sections.headerLines.push(line);
    }
  }
  return sections;
};

const parseSkillLines = (lines: string[]): Skills => {
  const skills: Record<string, string[]> = {};
  const addSkill = (category: string, value: string) => {
    const cleaned = value.replace(/^[•●▪◦‣·*\-–—\s]+/, "").replace(/[.;]+$/, "").trim();
    if (!cleaned || cleaned.length > 80) return;
    if (!skills[category]) skills[category] = [];
    if (!skills[category].includes(cleaned)) skills[category].push(cleaned);
  };

  const knownCategoryPattern =
    /^(technical\s+skills|tools\s*(?:&|and)\s*technologies|soft\s+skills|languages|certifications|technologies|tools|frameworks|libraries|databases)$/i;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const colonIndex = line.indexOf(":");
    let category = "Technical Skills";
    let valuesText = line;
    if (colonIndex > 0) {
      const left = line.slice(0, colonIndex).trim();
      const right = line.slice(colonIndex + 1).trim();
      if (left && left.length <= 45 && right) {
        category = knownCategoryPattern.test(left) ? left : left;
        valuesText = right;
      }
    }

    const values = valuesText
      .split(/[,\n;|•●▪]+/)
      .map((value) => value.trim())
      .filter(Boolean);
    for (const value of values) addSkill(category, value);
  }

  return skills;
};

const COMPANY_HINT =
  /\b(?:inc|llc|ltd|limited|corp|corporation|company|co\.|technologies|technology|systems|labs|studio|solutions|consulting|services|group|bank|agency|university|college|pvt|llp|foundation|software|infotech)\b/i;
const DEGREE_HINT =
  /\b(?:b\.?s\.?|b\.?a\.?|b\.?e\.?|b\.?tech|bachelor|m\.?s\.?|m\.?a\.?|m\.?e\.?|m\.?tech|master|mba|ph\.?d|doctorate|doctor|diploma|associate|high school|secondary)\b/i;
const SCHOOL_HINT =
  /\b(?:university|college|institute|school|academy|polytechnic|iit|nit|iiit)\b/i;

const splitRoleCompany = (lines: string[]) => {
  const joined = lines.map((line) => line.trim()).filter(Boolean).join(" | ");
  if (!joined) return { role: "", company: "" };

  const parts = joined
    .split(/\s*\|\s*|\s+[–—-]\s+|\s+at\s+|,\s*/i)
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length === 1) {
    return { role: "", company: parts[0] };
  }

  const companyPartIndex = parts.findIndex((part) => COMPANY_HINT.test(part));
  if (companyPartIndex >= 0) {
    const company = parts[companyPartIndex];
    const role = parts.filter((_, index) => index !== companyPartIndex).join(", ");
    return { role, company };
  }

  // Common layout: "Job Title, Company Name"
  return { role: parts[0], company: parts.slice(1).join(", ") };
};

const parseEducationEntries = (lines: string[]): Education[] => {
  const entries: Education[] = [];
  let current: Partial<Education> | null = null;
  let currentLines: string[] = [];

  const finalize = () => {
    if (!current) return;
    const entry: Education = {
      id: uid(),
      school: current.school || "",
      degree: current.degree || "",
      field: current.field || "",
      startYear: current.startYear || "",
      endYear: current.endYear || "",
      grade: current.grade || "",
    };
    if (
      entry.school ||
      entry.degree ||
      entry.field ||
      entry.startYear ||
      entry.endYear ||
      entry.grade
    ) {
      entries.push(entry);
    }
    current = null;
    currentLines = [];
  };

  const applyLines = (target: Partial<Education>, rawLines: string[]) => {
    const cleanedLines = rawLines
      .map((line) => line.replace(/^[•●▪◦‣·*-]\s*/, "").trim())
      .filter(Boolean);

    for (const line of cleanedLines) {
      const gradeMatch = line.match(
        /\b(?:gpa|cgpa|grade)\s*[:\-]?\s*\d+(?:\.\d+)?(?:\s*\/\s*\d+(?:\.\d+)?)?(?:\s*%)?/i,
      );
      if (gradeMatch && !target.grade) {
        target.grade = gradeMatch[0].trim();
        continue;
      }
      if (DATE_RANGE_REGEX.test(line) || /^(?:19|20)\d{2}$/.test(line)) {
        continue;
      }

      const content = line.replace(/[|]+/g, ",").trim();
      if (!content) continue;

      if (SCHOOL_HINT.test(content)) {
        if (content.includes(",")) {
          const parts = content.split(",").map((part) => part.trim()).filter(Boolean);
          const schoolParts = parts.filter((part) => SCHOOL_HINT.test(part));
          const otherParts = parts.filter((part) => !SCHOOL_HINT.test(part));
          if (!target.school) target.school = schoolParts.join(", ");
          const degreeText = otherParts.join(", ");
          if (degreeText && !target.degree) {
            if (DEGREE_HINT.test(degreeText)) {
              target.degree = degreeText;
            } else if (!target.field) {
              target.field = degreeText;
            }
          }
        } else if (!target.school) {
          target.school = content;
        }
      } else if (DEGREE_HINT.test(content)) {
        if (!target.degree) {
          target.degree = content;
        } else if (!target.field) {
          target.field = content;
        }
      } else if (!target.school) {
        target.school = content;
      } else if (!target.field) {
        target.field = content;
      }
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const rangeMatch = line.match(DATE_RANGE_REGEX);
    const yearOnlyMatch = line.match(/^(?:19|20)\d{2}$/);
    if (rangeMatch || yearOnlyMatch) {
      if (!current) current = {};
      if (!currentLines.length && (current.startYear || current.endYear)) {
        finalize();
        current = {};
      }
      if (rangeMatch) {
        current.startYear = rangeMatch[1].trim();
        current.endYear = rangeMatch[2].trim();
        const before = line.slice(0, rangeMatch.index).replace(/[|,–—-]\s*$/, "").trim();
        if (before) currentLines.push(before);
      } else if (yearOnlyMatch) {
        current.endYear = line;
      }
      continue;
    }

    if (current && (current.startYear || current.endYear) && currentLines.length > 0) {
      applyLines(current, currentLines);
      currentLines = [];
    }
    if (!current) current = {};
    currentLines.push(line);
  }

  if (current) {
    if (currentLines.length > 0) applyLines(current, currentLines);
    finalize();
  }

  return entries;
};

const parseExperienceEntries = (lines: string[]): Experience[] => {
  const entries: Experience[] = [];
  let current: Partial<Experience> | null = null;
  let currentHeaderLines: string[] = [];
  let pendingHeader: string[] = [];
  let currentDescription: string[] = [];

  const finalize = () => {
    if (!current) return;
    if (currentHeaderLines.length > 0) {
      const { role, company } = splitRoleCompany(currentHeaderLines);
      current.role = current.role || role;
      current.company = current.company || company;
    }
    const entry: Experience = {
      id: uid(),
      company: current.company || "",
      role: current.role || "",
      startDate: current.startDate || "",
      endDate: current.endDate || "",
      current: Boolean(current.current),
      description: currentDescription.join("\n").trim(),
    };
    if (
      entry.company ||
      entry.role ||
      entry.startDate ||
      entry.endDate ||
      entry.description
    ) {
      entries.push(entry);
    }
    current = null;
    currentHeaderLines = [];
    currentDescription = [];
  };

  const startEntryWithDate = (dateLine: string) => {
    finalize();
    const rangeMatch = dateLine.match(DATE_RANGE_REGEX);
    current = {};
    currentHeaderLines = [...pendingHeader];
    pendingHeader = [];
    if (rangeMatch) {
      const before = dateLine
        .slice(0, rangeMatch.index)
        .replace(/[|,–—-]\s*$/, "")
        .trim();
      const after = dateLine
        .slice((rangeMatch.index || 0) + rangeMatch[0].length)
        .replace(/^[|,–—\s]+/, "")
        .trim();
      if (before) currentHeaderLines.push(before);
      if (after) currentDescription.push(after);
      current.startDate = rangeMatch[1].trim();
      current.endDate = rangeMatch[2].trim();
      current.current = /present|current/i.test(rangeMatch[2]);
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const isBullet = /^[•●▪◦‣·*\-–—]\s+/.test(line);
    const dateMatch = line.match(DATE_RANGE_REGEX);

    if (dateMatch && !/^[•●▪◦‣·*\-]\s+/.test(line)) {
      if (current && !current.startDate && !current.endDate) {
        // Date line belongs to the entry whose header was already collected.
        const before = line
          .slice(0, dateMatch.index)
          .replace(/[|,–—-]\s*$/, "")
          .trim();
        if (before) currentHeaderLines.push(before);
        current.startDate = dateMatch[1].trim();
        current.endDate = dateMatch[2].trim();
        current.current = /present|current/i.test(dateMatch[2]);
      } else {
        startEntryWithDate(line);
      }
      continue;
    }

    if (isBullet || MONTH_YEAR.test(line) === false) {
      if (!isBullet && /\b(?:19|20)\d{2}\b/.test(line)) {
        // Line contains dates but did not match a clean range; keep it in header.
      }
    }

    if (!current) {
      if (isBullet) {
        // Bullet without a detected header/date — keep it with a blank entry.
        if (!current) {
          current = {};
          current.description = "";
        }
        currentDescription.push(line.replace(/^[•●▪◦‣·*-]\s*/, "").trim());
      } else {
        pendingHeader.push(line);
      }
      continue;
    }

    if (isBullet) {
      currentDescription.push(line.replace(/^[•●▪◦‣·*-]\s*/, "").trim());
    } else if (current.startDate || current.endDate || currentDescription.length > 0) {
      // Text after the entry's bullets is treated as the next entry's header.
      pendingHeader.push(line);
    } else {
      currentHeaderLines.push(line);
    }
  }

  finalize();

  // If no date ranges or headers were detected but the section had content,
  // preserve the raw lines as a single experience description instead of
  // fabricating companies or dates.
  if (entries.length === 0) {
    const content = lines
      .map((line) => line.replace(/^[•●▪◦‣·*-]\s*/, "").trim())
      .filter(Boolean);
    if (content.length > 0) {
      const headerLines: string[] = [];
      const descriptionLines: string[] = [];
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        if (/^[•●▪◦‣·*\-–—]\s+/.test(trimmed)) {
          descriptionLines.push(trimmed.replace(/^[•●▪◦‣·*-]\s*/, "").trim());
        } else if (descriptionLines.length === 0 && headerLines.length < 2) {
          headerLines.push(trimmed);
        } else {
          descriptionLines.push(trimmed);
        }
      }
      const { role, company } = splitRoleCompany(headerLines);
      entries.push({
        id: uid(),
        company,
        role,
        startDate: "",
        endDate: "",
        current: false,
        description: descriptionLines.join("\n").trim(),
      });
    }
  }

  return entries;
};

const parseProjectEntries = (lines: string[]): Project[] => {
  const projects: Project[] = [];
  let current: { name: string; description: string[]; link: string; tech: string } | null =
    null;

  const finalize = () => {
    if (!current) return;
    if (current.name || current.description.length > 0 || current.link || current.tech) {
      projects.push({
        id: uid(),
        name: current.name,
        description: current.description.join("\n").trim(),
        link: current.link,
        tech: current.tech,
      });
    }
    current = null;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    const isBullet = /^[•●▪◦‣·*\-–—]\s+/.test(line);
    const cleaned = line.replace(/^[•●▪◦‣·*\-–—]\s+/, "").trim();
    if (!cleaned) continue;

    if (!isBullet && current && current.description.length > 0) {
      finalize();
    }
    if (!current) {
      current = { name: "", description: [], link: "", tech: "" };
    }

    const urlMatch = cleaned.match(URL_REGEX);
    if (urlMatch && cleaned === urlMatch[0].trim()) {
      current.link = current.link || cleaned;
      continue;
    }
    const techMatch = cleaned.match(/^tech(?:nologies)?(?:\s+used)?\s*[:\-]\s*(.+)$/i);
    if (techMatch) {
      current.tech = current.tech || techMatch[1].trim();
      continue;
    }
    if (isBullet) {
      current.description.push(cleaned);
    } else if (!current.name) {
      // "Project Name | Tech | link" on one line
      const parts = cleaned.split(/\s*\|\s*/).map((part) => part.trim()).filter(Boolean);
      current.name = parts[0] || "";
      for (const part of parts.slice(1)) {
        if (URL_REGEX.test(part) && !current.link) {
          const found = part.match(URL_REGEX);
          current.link = found ? found[0] : part;
        } else if (part) {
          current.tech = current.tech ? `${current.tech}, ${part}` : part;
        }
      }
    } else {
      current.description.push(cleaned);
    }
  }
  finalize();
  return projects;
};

/**
 * Heuristic client-side parser for raw resume text. It only uses information
 * actually present in the text and leaves unknown fields empty.
 */
export function parseResumeText(rawText: string): ExtractedResumeData {
  const text = rawText.replace(/\r\n?/g, "\n");
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const sections = splitIntoSections(lines);
  const contact = extractContact(sections.headerLines.length > 0 ? sections.headerLines : lines.slice(0, 12));

  const summary = sections.summary.join(" ").replace(/\s+/g, " ").trim();

  const skills = parseSkillLines(sections.skills);
  if (sections.certifications.length > 0) {
    const certs = sections.certifications
      .map((line) => line.replace(/^[•●▪◦‣·*\-–—]\s+/, "").trim())
      .filter((line) => line.length > 0 && line.length <= 80);
    for (const cert of certs) {
      if (!skills["Certifications"]) skills["Certifications"] = [];
      if (!skills["Certifications"].includes(cert)) skills["Certifications"].push(cert);
    }
  }

  const rawParsed = {
    personal: {
      fullName: contact.fullName,
      email: contact.email,
      phone: contact.phone,
      address: contact.address,
      linkedin: contact.linkedin,
      website: contact.website,
      summary,
    },
    education: parseEducationEntries(sections.education),
    experience: parseExperienceEntries(sections.experience),
    skills,
    projects: parseProjectEntries(sections.projects),
  };

  return normalizeExtractedResume(rawParsed);
}

export const STARTER_RESUME_PROFILES: {
  label: string;
  role: string;
  data: ExtractedResumeData;
}[] = [
  {
    label: "Full Stack Engineer",
    role: "Senior Software Engineer",
    data: normalizeExtractedResume({
      personal: {
        fullName: "Jordan Lee",
        email: "jordan.lee@example.com",
        phone: "+1 (415) 555-0199",
        address: "San Francisco, CA",
        linkedin: "https://linkedin.com/in/jordanlee-dev",
        website: "https://jordanlee.io",
        summary:
          "Innovative Full Stack Engineer with 4+ years of experience architecting high-throughput distributed web systems, modern React frontends, and resilient Node.js backends in cloud environments.",
      },
      education: [
        {
          id: uid(),
          school: "University of California, Berkeley",
          degree: "Bachelor of Science",
          field: "Computer Science",
          startYear: "2017",
          endYear: "2021",
          grade: "3.9 GPA",
        },
      ],
      experience: [
        {
          id: uid(),
          company: "Nexus Cloud Systems",
          role: "Senior Software Engineer",
          startDate: "2022",
          endDate: "Present",
          current: true,
          description:
            "• Spearheaded migration of legacy monolith to containerized microservices, improving throughput by 45%.\n• Designed and maintained GraphQL APIs handling over 12M daily requests with sub-50ms latency.\n• Mentored 4 junior engineers on clean code practices, TypeScript patterns, and test automation.",
        },
        {
          id: uid(),
          company: "Apex Tech Labs",
          role: "Full Stack Developer",
          startDate: "2021",
          endDate: "2022",
          current: false,
          description:
            "• Built responsive customer analytics dashboard in Next.js and TailwindCSS, reducing bounce rate by 22%.\n• Implemented secure JWT authentication and Stripe billing integration.",
        },
      ],
      skills: {
        "Technical Skills": [
          "TypeScript",
          "JavaScript",
          "React",
          "Next.js",
          "Node.js",
          "Express",
          "PostgreSQL",
          "MongoDB",
          "GraphQL",
        ],
        "Tools & Technologies": [
          "Docker",
          "Kubernetes",
          "AWS (ECS, S3)",
          "Git",
          "GitHub Actions",
          "Jest",
          "Redis",
        ],
        "Soft Skills": [
          "Technical Mentorship",
          "Agile / Scrum",
          "Cross-functional Collaboration",
          "System Design",
        ],
        Languages: ["English (Native)", "Spanish (Conversational)"],
        Certifications: [
          "AWS Certified Solutions Architect",
          "CKA: Certified Kubernetes Administrator",
        ],
      },
      projects: [
        {
          id: uid(),
          name: "DevPulse CI/CD Monitor",
          description:
            "Real-time deployment tracker and error telemetry dashboard for Kubernetes clusters.",
          tech: "React, Node.js, WebSocket, Docker, TailwindCSS",
          link: "https://github.com/jordanlee/devpulse",
        },
      ],
    }),
  },
  {
    label: "Data Scientist & AI Specialist",
    role: "Data Scientist",
    data: normalizeExtractedResume({
      personal: {
        fullName: "Dr. Maya Patel",
        email: "maya.patel@example.com",
        phone: "+1 (617) 555-0142",
        address: "Boston, MA",
        linkedin: "https://linkedin.com/in/maya-patel-ai",
        website: "https://mayapatel.ai",
        summary:
          "Data Scientist with strong background in predictive modeling, NLP, and machine learning pipelines. Proven track record transforming unstructured enterprise data into actionable business intelligence.",
      },
      education: [
        {
          id: uid(),
          school: "Massachusetts Institute of Technology (MIT)",
          degree: "Master of Science",
          field: "Data Science & Machine Learning",
          startYear: "2019",
          endYear: "2021",
          grade: "3.95 GPA",
        },
      ],
      experience: [
        {
          id: uid(),
          company: "Cortex AI Solutions",
          role: "Lead Machine Learning Engineer",
          startDate: "2021",
          endDate: "Present",
          current: true,
          description:
            "• Developed generative LLM pipelines for customer ticket classification, cutting manual triage time by 60%.\n• Built end-to-end MLOps pipeline on AWS SageMaker with automated drift detection and re-training.",
        },
      ],
      skills: {
        "Technical Skills": [
          "Python",
          "PyTorch",
          "TensorFlow",
          "Scikit-Learn",
          "SQL",
          "Pandas",
          "NLP",
          "LLMs",
        ],
        "Tools & Technologies": [
          "AWS SageMaker",
          "Docker",
          "MLflow",
          "Airflow",
          "Tableau",
          "Git",
        ],
        "Soft Skills": [
          "Statistical Communication",
          "Hypothesis Testing",
          "Research Synthesis",
        ],
        Languages: ["English (Fluent)", "Gujarati (Native)"],
        Certifications: [
          "TensorFlow Developer Certificate",
          "AWS Certified Machine Learning - Specialty",
        ],
      },
      projects: [
        {
          id: uid(),
          name: "DocuSense LLM Assistant",
          description:
            "RAG-powered conversational engine querying 100k+ PDF technical manuals with high retrieval precision.",
          tech: "Python, LangChain, FAISS, Streamlit",
          link: "https://github.com/mayapatel/docusense",
        },
      ],
    }),
  },
];
