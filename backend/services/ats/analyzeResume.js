import {
  countSkillMatches,
  extractSkillsFromText,
  findSkillByName,
  getCompiledSkills,
} from "./skillDictionary.js";

export const ATS_DISCLAIMER =
  "ATS scores and recommendations are estimates based on the text and structure extracted from your uploaded file. They are not a guarantee of acceptance by any applicant tracking system or employer. Always review your resume for accuracy, and only include skills, experience, or achievements you genuinely have.";

const CATEGORY_WEIGHTS = {
  formatting: 15,
  keywords: 20,
  skills: 15,
  experience: 15,
  sections: 20,
  contact: 15,
};

const SECTION_DEFINITIONS = [
  {
    key: "summary",
    label: "Professional Summary",
    weight: 15,
    patterns: [
      /^(?:professional\s+|career\s+|executive\s+)?(?:summary|profile|objective|about\s+me)$/i,
    ],
  },
  {
    key: "experience",
    label: "Work Experience",
    weight: 25,
    patterns: [
      /^(?:(?:work|professional|relevant|employment)\s+)?(?:experience|history)$/i,
      /^(?:work|employment)\s+history$/i,
    ],
  },
  {
    key: "education",
    label: "Education",
    weight: 20,
    patterns: [
      /^(?:education|academic\s+background|academics|educational\s+background)$/i,
    ],
  },
  {
    key: "skills",
    label: "Skills",
    weight: 20,
    patterns: [
      /^(?:(?:technical|core|professional|key|soft)\s+)?(?:skills|competencies|proficiencies)(?:\s*(?:&|and|\/)\s*(?:tools|technologies|abilities|competencies))?$/i,
      /^(?:tools|technologies)\s*(?:&|and|\/)\s*(?:skills|technologies)$/i,
    ],
  },
  {
    key: "projects",
    label: "Projects",
    weight: 10,
    patterns: [
      /^(?:(?:personal|academic|key|selected|side)\s+)?(?:projects?|portfolio)$/i,
    ],
  },
  {
    key: "certifications",
    label: "Certifications",
    weight: 10,
    patterns: [
      /^(?:certifications?|licenses?|certificates?)(?:\s*(?:&|and|\/)\s*(?:licenses?|certifications?|training|courses?))?$/i,
    ],
  },
];

const countWords = (text) => (String(text || "").match(/[A-Za-z0-9][A-Za-z0-9+#.'-]*/g) || []).length;

const clamp = (value, min = 0, max = 100) =>
  Math.max(min, Math.min(max, Math.round(Number.isFinite(value) ? value : 0)));

const countRegex = (text, regex) => {
  if (!text) return 0;
  regex.lastIndex = 0;
  let count = 0;
  let match;
  while ((match = regex.exec(text)) !== null) {
    count += 1;
    if (match.index === regex.lastIndex) regex.lastIndex += 1;
  }
  return count;
};

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeLine = (line) =>
  String(line || "")
    .replace(/^[\s•●▪◦‣·*+\-–—]+/, "")
    .trim();

const matchesHeading = (text) => {
  const candidate = String(text || "")
    .replace(/[:：]+$/, "")
    .trim();
  if (!candidate) return null;
  if (candidate.length > 72) return null;
  if (countWords(candidate) > 10) return null;

  for (const section of SECTION_DEFINITIONS) {
    if (section.patterns.some((pattern) => pattern.test(candidate))) {
      return section.key;
    }
  }
  return null;
};

const detectSections = (text) => {
  const lines = String(text || "").split("\n");
  const sections = {};
  for (const def of SECTION_DEFINITIONS) {
    sections[def.key] = {
      present: false,
      headingDetected: false,
      lines: [],
      inlineText: "",
    };
  }

  let currentKey = null;

  for (const rawLine of lines) {
    const line = String(rawLine || "").trim();
    if (!line) continue;

    const cleaned = normalizeLine(line);
    let headingKey = matchesHeading(cleaned);
    let inline = "";

    if (!headingKey) {
      const colonIndex = line.search(/[:：]/);
      if (colonIndex > 0) {
        const left = normalizeLine(line.slice(0, colonIndex));
        const right = line.slice(colonIndex + 1).trim();
        const possibleKey = matchesHeading(left);
        if (possibleKey && left.length <= 50) {
          headingKey = possibleKey;
          inline = right;
        }
      }
    }

    if (headingKey) {
      const section = sections[headingKey];
      section.present = true;
      section.headingDetected = true;
      if (inline) section.lines.push(inline);
      currentKey = headingKey;
      continue;
    }

    if (currentKey) {
      sections[currentKey].lines.push(line);
    }
  }

  for (const key of Object.keys(sections)) {
    const section = sections[key];
    section.content = section.lines.join("\n").trim();
    section.wordCount = countWords(section.content);
    section.present = Boolean(section.headingDetected && section.content.length >= 2);
  }

  return sections;
};


const emailRegexForCleanup = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;

const extractContactInfo = (text) => {
  const rawText = String(text || "");
  const lines = rawText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const firstHeadingIndex = lines.findIndex(
    (line) => line.length <= 80 && matchesHeading(normalizeLine(line)),
  );
  const headerLines = (
    firstHeadingIndex > 0 ? lines.slice(0, firstHeadingIndex) : lines
  )
    .filter((line) => line.length <= 160)
    .slice(0, 10);

  const emailMatch = rawText.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/);
  const email = emailMatch ? emailMatch[0] : "";

  let phone = "";
  const phoneRegex = /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)[\s.-]?|\d{2,4}[\s.-])\d{3,4}[\s.-]?\d{3,4}/g;
  let phoneMatch;
  while ((phoneMatch = phoneRegex.exec(rawText)) !== null) {
    const candidate = phoneMatch[0].trim();
    const digits = candidate.replace(/\D/g, "");
    if (digits.length >= 7 && digits.length <= 15) {
      phone = candidate;
      break;
    }
  }
  if (!phone) {
    const digitsOnly = rawText.match(/(?<!\d)\d{10}(?!\d)/);
    if (digitsOnly) phone = digitsOnly[0];
  }

  const linkedinMatch = rawText.match(
    /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/(?:in|pub)\/[A-Za-z0-9_%.-]+/i,
  );
  const linkedin = linkedinMatch ? linkedinMatch[0] : "";

  const withoutEmail = rawText.replace(emailRegexForCleanup, " ");
  const withoutLinkedIn = withoutEmail.replace(
    /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/[^\s|,;)]+/gi,
    " ",
  );

  let website = "";
  const urlMatch = withoutLinkedIn.match(
    /(?:https?:\/\/|www\.)[^\s<>()|,;]+|\b[a-z0-9-]+\.(?:dev|io|me|app|tech|design|portfolio)\b(?:\/[^\s<>()|,;]*)?/i,
  );
  if (urlMatch) {
    website = urlMatch[0].replace(/[.,;]+$/, "");
  } else {
    const githubMatch = withoutLinkedIn.match(
      /(?:https?:\/\/)?(?:www\.)?github\.com\/[A-Za-z0-9_.-]+/i,
    );
    if (githubMatch) website = githubMatch[0];
  }

  let location = "";
  for (const line of headerLines) {
    const labeled = line.match(/^(?:location|address|based in)\s*[:\-]\s*(.+)$/i);
    if (labeled) {
      location = labeled[1].trim().slice(0, 100);
      break;
    }
  }
  if (!location) {
    for (const line of headerLines) {
      const cleanedLine = line
        .replace(emailRegexForCleanup, " ")
        .replace(/(?:https?:\/\/|www\.)[^\s|,;]+/gi, " ")
        .replace(/(?:linkedin\.com|github\.com)\/[^\s|,;]+/gi, " ")
        .replace(/\+?\d[\d().\-\s]{6,}\d/g, " ")
        .replace(/\s{2,}/g, " ")
        .trim();
      if (!cleanedLine || cleanedLine.length > 90) continue;
      const cityState = cleanedLine.match(
        /\b([A-Z][A-Za-z.'-]+(?:\s+[A-Z][A-Za-z.'-]+){0,2}),\s*(?:(?:[A-Z]{2})(?![A-Za-z])|India|Canada|United States|USA|UK|United Kingdom|Australia|Germany|France|Singapore|United Arab Emirates|UAE|Remote|Europe|Asia)\b/,
      );
      if (cityState) {
        location = cityState[0].trim();
        break;
      }
      if (/^remote(?:\s*\([^)]+\))?$/i.test(cleanedLine.trim())) {
        location = cleanedLine.trim();
        break;
      }
    }
  }

  let name = "";
  for (const line of headerLines) {
    const labeled = line.match(/^(?:name)\s*[:\-]\s*(.+)$/i);
    if (labeled) {
      name = labeled[1].trim().slice(0, 100);
      break;
    }
  }
  if (!name) {
    for (const line of headerLines) {
      if (!line || line.length < 2 || line.length > 60) continue;
      if (/@|https?:\/\/|www\.|linkedin\.com/i.test(line)) continue;
      if (/[0-9]{2,}/.test(line.replace(/\b(?:19|20)\d{2}\b/g, ""))) continue;
      if (matchesHeading(normalizeLine(line))) continue;
      if (/^(resume|curriculum vitae|cv|curriculum vitae)\b/i.test(line)) continue;
      if (/^(experience|education|skills|projects|certifications?|summary)$/i.test(line)) continue;
      const words = line.replace(/[|•,]+/g, " ").trim().split(/\s+/).filter(Boolean);
      if (words.length >= 2 && words.length <= 5 && /^[A-Za-z\u00C0-\u024F.'\-\s]+$/.test(line)) {
        name = line.trim();
        break;
      }
    }
  }

  const fieldValues = {
    name,
    email,
    phone,
    location,
    linkedin,
    website,
  };
  const weights = {
    name: 20,
    email: 25,
    phone: 20,
    location: 15,
    linkedin: 10,
    website: 10,
  };
  const labels = {
    name: "Full name",
    email: "Email address",
    phone: "Phone number",
    location: "Location",
    linkedin: "LinkedIn profile",
    website: "Website or portfolio",
  };

  const presentFields = Object.keys(fieldValues).filter((key) => Boolean(fieldValues[key]));
  const missingFields = Object.keys(fieldValues).filter((key) => !fieldValues[key]);
  const score = clamp(
    presentFields.reduce((total, key) => total + weights[key], 0),
  );

  return {
    ...fieldValues,
    presentFields,
    missingFields,
    missingLabels: missingFields.map((key) => labels[key]),
    score,
  };
};


const analyzeExperience = (sections, jdKeywords = [], hasJobDescription = false) => {
  const experienceSection = sections.experience;
  const experiencePresent = Boolean(experienceSection?.present);
  const experienceText = experiencePresent ? experienceSection.content : "";

  const lines = experienceText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const explicitBullets = lines
    .filter((line) => /^(?:[•●▪◦‣·*-]|\d+[.)])\s+/.test(line))
    .map((line) => line.replace(/^(?:[•●▪◦‣·*-]|\d+[.)])\s+/, "").trim())
    .filter(Boolean);

  const hasExplicitBullets = explicitBullets.length > 0;
  const bulletLines = hasExplicitBullets
    ? explicitBullets
    : lines.filter(
        (line) =>
          line.length >= 30 &&
          !/@|https?:\/\//i.test(line) &&
          !/^(?:(?:19|20)\d{2}|[A-Z][a-z]{2,8}\.?\s+(?:19|20)\d{2})\s*(?:-|–|—|to)\s*(?:(?:19|20)\d{2}|[A-Z][a-z]{2,8}\.?\s+(?:19|20)\d{2}|present|current)/i.test(
            line,
          ),
      );

  const ACTION_VERBS = new Set([
    "achieved", "accelerated", "administered", "analyzed", "architected",
    "automated", "boosted", "built", "collaborated", "conceived", "conducted",
    "consolidated", "coordinated", "created", "cut", "decreased", "delivered",
    "designed", "developed", "directed", "drove", "engineered", "enhanced",
    "established", "executed", "expanded", "facilitated", "generated", "grew",
    "guided", "identified", "implemented", "improved", "increased", "influenced",
    "initiated", "integrated", "introduced", "launched", "led", "managed",
    "mentored", "migrated", "modernized", "negotiated", "optimized",
    "orchestrated", "organized", "oversaw", "planned", "pioneered", "produced",
    "reduced", "redesigned", "refactored", "resolved", "restructured",
    "revamped", "scaled", "secured", "spearheaded", "standardized",
    "streamlined", "supervised", "supported", "tested", "trained",
    "transformed", "upgraded", "validated", "wrote",
  ]);

  const startsWithActionVerb = (bullet) => {
    const words = bullet
      .toLowerCase()
      .replace(/[^a-z\s]/g, " ")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 3);
    return words.some((word) => ACTION_VERBS.has(word));
  };

  const quantifiedRegex =
    /[$€£]\s?\d|\b\d+(?:\.\d+)?\s*(?:%|percent|x|times|million|billion|k|m|bn)\b|\b(?:reduced|increased|improved|saved|grew|cut|raised|boosted|accelerated|delivered|generated|managed|led|drove)\b[^.\n]{0,60}\b\d+|\b\d+\+?\s+(?:users|customers|clients|projects|employees|people|engineers|members|countries|markets|stores|tickets|requests|accounts|transactions|leads)\b/i;

  const actionVerbBullets = bulletLines.filter(startsWithActionVerb).length;
  const quantifiedBullets = bulletLines.filter((line) => quantifiedRegex.test(line)).length;
  const bulletCount = bulletLines.length;
  const actionVerbRatio = bulletCount > 0 ? actionVerbBullets / bulletCount : 0;
  const quantifiedRatio = bulletCount > 0 ? quantifiedBullets / bulletCount : 0;

  const dateRangeRegex =
    /(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s*,?\s*(?:19|20)\d{2}|\b(?:19|20)\d{2}\b)\s*(?:-|–|—|to)\s*(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s*,?\s*(?:19|20)\d{2}|\b(?:19|20)\d{2}\b|present|current)/gi;
  const dateRangeCount = countRegex(experienceText, dateRangeRegex);
  const rolesCount = dateRangeCount > 0 ? dateRangeCount : experiencePresent ? 1 : 0;

  let relevanceCoverage = null;
  let relevanceMatchedWeight = 0;
  let relevanceTotalWeight = 0;

  if (hasJobDescription && jdKeywords.length > 0) {
    for (const keyword of jdKeywords) {
      const weight = keyword.importance === "high" ? 2 : 1;
      relevanceTotalWeight += weight;
      if (keywordResumeCount(experienceText, keyword) > 0) {
        relevanceMatchedWeight += weight;
      }
    }
    relevanceCoverage =
      relevanceTotalWeight > 0
        ? Math.round((relevanceMatchedWeight / relevanceTotalWeight) * 100)
        : 0;
  }

  let score;
  if (hasJobDescription && relevanceCoverage !== null) {
    score =
      (experiencePresent ? 10 : 0) +
      Math.round(actionVerbRatio * 20) +
      Math.round(quantifiedRatio * 20) +
      (dateRangeCount > 0 ? 15 : experiencePresent && /\b(?:19|20)\d{2}\b/.test(experienceText) ? 7 : 0) +
      Math.round((relevanceCoverage / 100) * 35);
  } else {
    score =
      (experiencePresent ? 15 : 0) +
      Math.round(actionVerbRatio * 30) +
      Math.round(quantifiedRatio * 30) +
      (dateRangeCount > 0 ? 15 : experiencePresent && /\b(?:19|20)\d{2}\b/.test(experienceText) ? 7 : 0) +
      Math.min(10, bulletCount * 2);
  }

  const notes = [];
  if (!experiencePresent) {
    notes.push("No standard experience section heading was detected.");
  } else {
    notes.push(
      bulletCount > 0
        ? `${bulletCount} experience bullet${bulletCount === 1 ? "" : "s"} detected.`
        : "No clear bullet points were detected in the experience section.",
    );
    notes.push(
      bulletCount > 0
        ? `${actionVerbBullets} of ${bulletCount} bullets start with a strong action verb.`
        : "Start each bullet with a strong action verb.",
    );
    notes.push(
      bulletCount > 0
        ? `${quantifiedBullets} of ${bulletCount} bullets include a measurable result.`
        : "Add measurable results to show impact where you have real numbers.",
    );
    notes.push(
      dateRangeCount > 0
        ? `${dateRangeCount} date range${dateRangeCount === 1 ? "" : "s"} detected.`
        : "No clear date ranges were detected in experience entries.",
    );
  }
  if (relevanceCoverage !== null) {
    notes.push(
      `${relevanceCoverage}% of weighted job-description keywords appear in your experience section.`,
    );
  }

  return {
    score: clamp(score),
    experiencePresent,
    bulletCount,
    actionVerbBullets,
    quantifiedBullets,
    actionVerbRatio: Math.round(actionVerbRatio * 100),
    quantifiedRatio: Math.round(quantifiedRatio * 100),
    dateRangeCount,
    rolesCount,
    relevanceCoverage,
    notes,
  };
};

const keywordResumeCount = (text, keyword) => {
  if (!text || !keyword) return 0;
  if (keyword.kind === "skill") {
    const skill = findSkillByName(keyword.term);
    if (skill) return countSkillMatches(text, skill);
  }
  const normalized = String(keyword.term || "").trim().toLowerCase();
  if (!normalized) return 0;
  const escaped = normalized.split(/\s+/).map(escapeRegex).join("\\s+");
  const startsWithWord = /^[a-z0-9]/i.test(normalized);
  const endsWithWord = /[a-z0-9]$/i.test(normalized);
  const suffix =
    endsWithWord && !/[sx]$/i.test(normalized) ? "(?:s|es)?" : "";
  const pattern = new RegExp(
    `${startsWithWord ? "(?<![a-z0-9])" : ""}${escaped}${suffix}${endsWithWord ? "(?![a-z0-9])" : ""}`,
    "gi",
  );
  return countRegex(text, pattern);
};

const STOP_WORDS = new Set(
  `a an and are as at be been being but by can could did do does doing for from had has have having he her here hers herself him himself his how i if in into is it its itself just me more most my myself no nor not of off on once only or other our ours ourselves out over own same she should so some such than that the their theirs them themselves then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours yourself yourselves
  about above across after again against all am any because before below between during few further own then once
  job jobs role roles position positions candidate candidates applicant applicants opportunity opportunities company companies team teams work working works worked experience experiences experienced year years skill skills skilled ability abilities able strong excellent good great high highly well knowledge understanding familiarity proficient proficiency hands plus bonus preferred required requirement requirements responsibility responsibilities responsible include includes including etc using use used new also must should would will may might can could
  looking seeking join hiring apply application benefits salary equal employer diversity inclusive remote hybrid onsite full-time part-time contract
  help helps helping ensure ensuring provide provides providing support supporting assist assisting perform performing conduct conducting prepare preparing review reviewing coordinate coordinating monitor monitoring identify identifying resolve resolving contribute contributing demonstrate demonstrating utilize utilizing leverage leveraging collaborate collaborating partner partnering deliver delivering drive driving lead leading manage managing develop developing build building create creating maintain maintaining participate participating
  fast fast-paced paced world mission impact make making take taking get getting keep keeping find finding work-life balance growth professional personal`
    .split(/\s+/)
    .filter(Boolean),
);

const extractJobRequirements = (jobDescription, jobTitle) => {
  const jd = String(jobDescription || "");
  const titleLower = String(jobTitle || "").toLowerCase();
  const compiledSkills = getCompiledSkills();
  const skillAliasSet = new Set();
  const aliasTokenSet = new Set();

  for (const skill of compiledSkills) {
    for (const alias of skill.aliases) {
      skillAliasSet.add(alias.toLowerCase());
      for (const token of alias.toLowerCase().split(/[^a-z0-9+#.]+/)) {
        if (token.length >= 2) aliasTokenSet.add(token);
      }
    }
  }

  const jdSkills = [];
  for (const skill of compiledSkills) {
    const count = countSkillMatches(jd, skill);
    if (count > 0) {
      jdSkills.push({
        name: skill.name,
        category: skill.category,
        count,
      });
    }
  }
  jdSkills.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  const rawTokens = [];
  const tokenRegex = /[A-Za-z][A-Za-z0-9+#]*/g;
  let tokenMatch;
  while ((tokenMatch = tokenRegex.exec(jd)) !== null) {
    const raw = tokenMatch[0];
    const lower = raw.toLowerCase();
    rawTokens.push({ raw, lower });
  }

  const filteredTokens = rawTokens.filter((token) => {
    if (token.lower.length < 2) return false;
    if (STOP_WORDS.has(token.lower)) return false;
    if (aliasTokenSet.has(token.lower)) return false;
    return true;
  });

  const tokenStats = new Map();
  for (const token of filteredTokens) {
    const existing = tokenStats.get(token.lower);
    const isCapitalized = /^[A-Z]/.test(token.raw);
    const isUpper = token.raw.length >= 2 && token.raw === token.raw.toUpperCase();
    if (!existing) {
      tokenStats.set(token.lower, {
        display: isCapitalized || isUpper ? token.raw : token.lower,
        lower: token.lower,
        count: 1,
        capitalized: isCapitalized,
        upper: isUpper,
      });
    } else {
      existing.count += 1;
      if (!existing.capitalized && isCapitalized) existing.display = token.raw;
      existing.capitalized = existing.capitalized || isCapitalized;
      existing.upper = existing.upper || isUpper;
    }
  }

  const generalCandidates = [];
  for (const stat of tokenStats.values()) {
    const isAcronym = stat.upper && stat.lower.length >= 2;
    if (stat.count < 2 && !stat.capitalized && !isAcronym) continue;
    if (stat.lower.length < 3 && !isAcronym) continue;
    generalCandidates.push({
      ...stat,
      score: stat.count * 10 + (stat.capitalized || stat.upper ? 4 : 0) + Math.min(stat.lower.length, 12) * 0.2,
    });
  }
  generalCandidates.sort((a, b) => b.score - a.score || a.lower.localeCompare(b.lower));

  const bigramStats = new Map();
  for (let i = 0; i < filteredTokens.length - 1; i += 1) {
    const first = filteredTokens[i].lower;
    const second = filteredTokens[i + 1].lower;
    if (!first || !second) continue;
    const phrase = `${first} ${second}`;
    if (skillAliasSet.has(phrase)) continue;
    if (STOP_WORDS.has(first) || STOP_WORDS.has(second)) continue;
    const existing = bigramStats.get(phrase);
    if (existing) {
      existing.count += 1;
    } else {
      bigramStats.set(phrase, {
        lower: phrase,
        display: `${filteredTokens[i].raw} ${filteredTokens[i + 1].raw}`,
        count: 1,
      });
    }
  }

  const bigramCandidates = Array.from(bigramStats.values())
    .filter((item) => item.count >= 2)
    .sort((a, b) => b.count - a.count || a.lower.localeCompare(b.lower))
    .slice(0, 4);

  const keywords = [];
  const seen = new Set();

  for (const skill of jdSkills.slice(0, 18)) {
    const lowered = skill.name.toLowerCase();
    if (seen.has(lowered)) continue;
    seen.add(lowered);
    const appearsInTitle = compiledSkills
      .find((item) => item.name === skill.name)
      ?.aliases.some((alias) => titleLower.includes(alias));
    keywords.push({
      term: skill.name,
      normalized: lowered,
      kind: "skill",
      importance: skill.count >= 2 || appearsInTitle ? "high" : "normal",
      countInJD: skill.count,
      matched: false,
      resumeCount: 0,
    });
  }

  for (const candidate of generalCandidates) {
    if (keywords.length >= 25) break;
    if (seen.has(candidate.lower)) continue;
    seen.add(candidate.lower);
    const appearsInTitle = titleLower.includes(candidate.lower);
    keywords.push({
      term: candidate.display,
      normalized: candidate.lower,
      kind: "keyword",
      importance: candidate.count >= 2 || candidate.capitalized || appearsInTitle ? "high" : "normal",
      countInJD: candidate.count,
      matched: false,
      resumeCount: 0,
    });
  }

  for (const candidate of bigramCandidates) {
    if (keywords.length >= 28) break;
    if (seen.has(candidate.lower)) continue;
    seen.add(candidate.lower);
    keywords.push({
      term: candidate.display,
      normalized: candidate.lower,
      kind: "keyword",
      importance: candidate.count >= 2 ? "high" : "normal",
      countInJD: candidate.count,
      matched: false,
      resumeCount: 0,
    });
  }

  return { jdSkills, keywords };
};

const analyzeKeywordsAndSkills = (text, jobDescription, jobTitle, sections, experienceMetrics) => {
  const trimmedJd = String(jobDescription || "").trim();
  const hasJobDescription = trimmedJd.length > 0;
  const resumeSkillsRaw = extractSkillsFromText(text);
  const resumeSkills = resumeSkillsRaw.map(({ name, category, count }) => ({
    name,
    category,
    count,
  }));

  if (!hasJobDescription) {
    const resumeKeywordTerms = resumeSkills.slice(0, 24).map((skill) => skill.name);
    const skillScore = Math.min(40, resumeSkills.length * 5);
    const actionVerbScore = Math.min(30, experienceMetrics.actionVerbBullets * 5);
    const quantifiedScore = Math.min(30, experienceMetrics.quantifiedBullets * 10);
    const keywordScore = clamp(skillScore + actionVerbScore + quantifiedScore);

    const keywordResult = {
      hasJobDescription: false,
      coverage: null,
      score: keywordScore,
      totalKeywords: 0,
      matchedCount: 0,
      matched: resumeKeywordTerms,
      missing: [],
      jobKeywords: [],
      resumeKeywords: resumeKeywordTerms,
      summary:
        "No job description provided — this measures resume keyword strength from recognized skills, action verbs, and measurable achievements rather than a specific job match.",
    };

    const skillsSectionPresent = Boolean(sections.skills?.present);
    const hardSkills = resumeSkills.filter((skill) => skill.category !== "soft");
    const skillsScore = clamp(
      (skillsSectionPresent ? 30 : 0) +
        Math.min(40, resumeSkills.length * 5) +
        Math.min(30, hardSkills.length * 4),
    );

    const skillResult = {
      score: skillsScore,
      coverage: null,
      resumeSkills,
      matchedSkills: [],
      missingSkills: [],
      jdSkills: [],
      summary: `${resumeSkills.length} recognized skill${resumeSkills.length === 1 ? "" : "s"} detected in your resume. Add a job description to compare skills against a specific role.`,
    };

    return { keywordResult, skillResult };
  }

  const { jdSkills, keywords } = extractJobRequirements(trimmedJd, jobTitle);
  const compiledLookup = new Map(getCompiledSkills().map((skill) => [skill.name, skill]));

  let totalWeight = 0;
  let matchedWeight = 0;
  const matched = [];
  const missing = [];

  const evaluatedKeywords = keywords.map((keyword) => {
    const resumeCount = keywordResumeCount(text, keyword);
    const matchedFlag = resumeCount > 0;
    const weight = keyword.importance === "high" ? 2 : 1;
    totalWeight += weight;
    if (matchedFlag) {
      matchedWeight += weight;
      matched.push(keyword.term);
    } else {
      missing.push(keyword.term);
    }
    return {
      ...keyword,
      matched: matchedFlag,
      resumeCount,
    };
  });

  const coverage =
    totalWeight > 0 ? Math.round((matchedWeight / totalWeight) * 100) : null;

  const keywordScore =
    coverage !== null
      ? coverage
      : clamp(
          Math.min(40, resumeSkills.length * 5) +
            Math.min(30, experienceMetrics.actionVerbBullets * 5) +
            Math.min(30, experienceMetrics.quantifiedBullets * 10),
        );

  const keywordResult = {
    hasJobDescription: true,
    coverage,
    score: keywordScore,
    totalKeywords: evaluatedKeywords.length,
    matchedCount: matched.length,
    matched,
    missing,
    jobKeywords: evaluatedKeywords,
    resumeKeywords: resumeSkills.slice(0, 24).map((skill) => skill.name),
    summary:
      coverage !== null
        ? `${matched.length} of ${evaluatedKeywords.length} job-description keywords found (${coverage}% weighted coverage).`
        : "Job description was provided, but no clear keywords could be extracted from it.",
  };

  const jdSkillDetails = jdSkills.map((skill) => {
    const compiled = compiledLookup.get(skill.name);
    const resumeCount = compiled ? countSkillMatches(text, compiled) : 0;
    const matchedFlag = resumeCount > 0;
    return {
      name: skill.name,
      category: skill.category,
      countInJD: skill.count,
      matched: matchedFlag,
      resumeCount,
    };
  });

  const matchedSkills = jdSkillDetails
    .filter((skill) => skill.matched)
    .map((skill) => skill.name);
  const missingSkills = jdSkillDetails
    .filter((skill) => !skill.matched)
    .map((skill) => skill.name);
  const skillsCoverage =
    jdSkillDetails.length > 0
      ? Math.round((matchedSkills.length / jdSkillDetails.length) * 100)
      : null;

  const skillsSectionPresent = Boolean(sections.skills?.present);
  const hardSkills = resumeSkills.filter((skill) => skill.category !== "soft");
  const skillsScore =
    skillsCoverage !== null
      ? clamp(
          skillsCoverage * 0.75 +
            (skillsSectionPresent ? 15 : 0) +
            Math.min(10, resumeSkills.length),
        )
      : clamp(
          (coverage ?? 0) * 0.6 +
            (skillsSectionPresent ? 20 : 0) +
            Math.min(20, resumeSkills.length * 2),
        );

  const skillResult = {
    score: skillsScore,
    coverage: skillsCoverage,
    resumeSkills,
    matchedSkills,
    missingSkills,
    jdSkills: jdSkillDetails,
    summary:
      jdSkillDetails.length > 0
        ? `${matchedSkills.length} of ${jdSkillDetails.length} job-description skills found in your resume (${skillsCoverage}% coverage). ${hardSkills.length} recognized skill${hardSkills.length === 1 ? "" : "s"} detected overall.`
        : `No specific skills were recognized in the job description. ${resumeSkills.length} recognized skill${resumeSkills.length === 1 ? "" : "s"} detected in your resume.`,
  };

  return { keywordResult, skillResult };
};

const analyzeFormatting = (text, hints, sections) => {
  const words = countWords(text);
  const nonSpaceChars = text.replace(/\s/g, "");
  const letterChars = (text.match(/[A-Za-z]/g) || []).length;
  const letterRatio = nonSpaceChars.length > 0 ? letterChars / nonSpaceChars.length : 0;
  const pageCount = Number(hints?.pageCount || 1);
  const pageCountEstimated = Boolean(hints?.pageCountEstimated);

  const checks = [];

  // 1. Unreadable extraction
  let readableStatus = "pass";
  let readableScore = 100;
  let readableDetail = `${words} words extracted with ${Math.round(letterRatio * 100)}% readable letter characters.`;
  let readableRecommendation;
  if (words < 60 || letterRatio < 0.55) {
    readableStatus = "fail";
    readableScore = 0;
    readableDetail = `Only ${words} words could be read reliably (${Math.round(letterRatio * 100)}% readable characters). The file may be scanned, image-based, or contain garbled text.`;
    readableRecommendation =
      "Upload a text-based PDF or DOCX instead of a scanned image, and avoid text inside images.";
  } else if (words < 150) {
    readableStatus = "warning";
    readableScore = 50;
    readableDetail = `Only ${words} words were extracted. The resume may be too sparse or partly unreadable.`;
    readableRecommendation =
      "Make sure all important content is real selectable text rather than an image.";
  }
  checks.push({
    id: "unreadableExtraction",
    label: "Readable text extraction",
    weight: 20,
    status: readableStatus,
    score: readableScore,
    detail: readableDetail,
    recommendation: readableRecommendation,
  });

  // 2. Length / page count
  let lengthStatus = "pass";
  let lengthScore = 100;
  let lengthDetail = `${pageCount} page${pageCount === 1 ? "" : "s"}${pageCountEstimated ? " (estimated)" : ""}, ${words} words.`;
  let lengthRecommendation;
  if (words < 180) {
    lengthStatus = "warning";
    lengthScore = 50;
    lengthDetail = `Resume is very short (${words} words, ${pageCount} page${pageCount === 1 ? "" : "s"}).`;
    lengthRecommendation =
      "Add relevant detail about your real experience, projects, and skills without padding.";
  } else if (pageCount > 2 || words > 1150) {
    lengthStatus = "warning";
    lengthScore = 55;
    lengthDetail = `Resume is long (${pageCount} page${pageCount === 1 ? "" : "s"}, ${words} words). Recruiters and ATS systems usually prefer 1–2 focused pages.`;
    lengthRecommendation =
      "Trim older or less relevant detail and keep the resume focused on the target role.";
  }
  checks.push({
    id: "length",
    label: "Resume length",
    weight: 10,
    status: lengthStatus,
    score: lengthScore,
    detail: lengthDetail,
    recommendation: lengthRecommendation,
  });

  // 3. Fonts
  const rawFonts = Array.isArray(hints?.fonts) ? hints.fonts.filter(Boolean) : [];
  const standardFontPattern =
    /arial|helvetica|calibri|cambria|times|georgia|garamond|verdana|tahoma|trebuchet|inter|roboto|open.?sans|lato|aptos|courier|consolas|source.?sans|noto.?sans|dm.?sans|playfair/i;
  const normalizeFontFamily = (font) =>
    String(font)
      .replace(/^[A-Z]{6}\+/, "")
      .split(/[-,+]/)[0]
      .replace(/MT$/i, "")
      .trim();
  const fontFamilies = Array.from(
    new Set(rawFonts.map(normalizeFontFamily).filter(Boolean)),
  );
  const nonStandardFonts = fontFamilies.filter((font) => !standardFontPattern.test(font));
  let fontsStatus = "pass";
  let fontsScore = 100;
  let fontsDetail = "";
  let fontsRecommendation;

  if (fontFamilies.length === 0) {
    fontsStatus = "info";
    fontsScore = 75;
    fontsDetail =
      "Font information could not be detected from this file. Use one or two standard, consistent fonts.";
    fontsRecommendation =
      "Use standard fonts such as Arial, Calibri, or Inter so ATS parsers read text reliably.";
  } else if (nonStandardFonts.length > 0 || fontFamilies.length > 2) {
    fontsStatus = "warning";
    fontsScore = 55;
    fontsDetail = `Detected ${fontFamilies.length} font famil${fontFamilies.length === 1 ? "y" : "ies"}: ${fontFamilies.slice(0, 6).join(", ")}${nonStandardFonts.length ? `. Unusual font(s): ${nonStandardFonts.slice(0, 4).join(", ")}.` : "."}`;
    fontsRecommendation =
      "Use one or two standard fonts such as Arial, Calibri, Georgia, or Inter throughout the document.";
  } else {
    fontsDetail = `Standard, consistent font famil${fontFamilies.length === 1 ? "y" : "ies"} detected: ${fontFamilies.join(", ")}.`;
  }
  checks.push({
    id: "fonts",
    label: "Fonts & typography",
    weight: 15,
    status: fontsStatus,
    score: fontsScore,
    detail: fontsDetail,
    recommendation: fontsRecommendation,
  });

  // 4. Columns, tables, text boxes
  const tableCount = Number(hints?.tableCount || 0);
  const hasColumns = Boolean(hints?.hasColumns);
  const hasTextBoxes = Boolean(hints?.hasTextBoxes);
  let structureStatus = "pass";
  let structureScore = 100;
  let structureDetail = "No tables or multi-column layout markers detected.";
  let structureRecommendation;
  if (tableCount > 0 || hasColumns || hasTextBoxes) {
    structureStatus = "fail";
    structureScore = 0;
    const parts = [];
    if (tableCount > 0) parts.push(`${tableCount} table${tableCount === 1 ? "" : "s"}`);
    if (hasColumns) parts.push("multi-column layout");
    if (hasTextBoxes) parts.push("text box content");
    structureDetail = `Detected ${parts.join(", ")}. ATS parsers can read text in the wrong order or skip content inside these structures.`;
    structureRecommendation =
      "Use a single-column layout without tables or text boxes, and put all important content in the main body.";
  }
  checks.push({
    id: "columnsAndTables",
    label: "Columns, tables & text boxes",
    weight: 20,
    status: structureStatus,
    score: structureScore,
    detail: structureDetail,
    recommendation: structureRecommendation,
  });

  // 5. Headers / footers
  const hasHeaderFooter = Boolean(hints?.hasHeaderFooter);
  checks.push({
    id: "headersFooters",
    label: "Headers & footers",
    weight: 5,
    status: hasHeaderFooter ? "warning" : "pass",
    score: hasHeaderFooter ? 50 : 100,
    detail: hasHeaderFooter
      ? "Repeated header/footer content or page numbers were detected. Some ATS systems skip headers and footers."
      : "No repeated header/footer content was detected.",
    recommendation: hasHeaderFooter
      ? "Keep your name, contact details, and important content in the main body instead of headers or footers."
      : undefined,
  });

  // 6. Graphics
  const imageCount = Number(hints?.imageCount || 0);
  let graphicsStatus = "pass";
  let graphicsScore = 100;
  let graphicsDetail = "No images or graphics were detected.";
  let graphicsRecommendation;
  if (hasTextBoxes) {
    graphicsStatus = "fail";
    graphicsScore = 0;
    graphicsDetail = "Floating text boxes were detected, which many ATS parsers cannot read reliably.";
    graphicsRecommendation =
      "Replace text boxes with normal single-column paragraphs.";
  } else if (imageCount > 0) {
    graphicsStatus = "warning";
    graphicsScore = 55;
    graphicsDetail = `${imageCount} image or graphic element${imageCount === 1 ? "" : "s"} detected. Photos, icons, charts, and logos can distract ATS parsers and recruiters.`;
    graphicsRecommendation =
      "Remove photos, icons, and decorative graphics; present important information as plain text.";
  }
  checks.push({
    id: "graphics",
    label: "Images & graphics",
    weight: 10,
    status: graphicsStatus,
    score: graphicsScore,
    detail: graphicsDetail,
    recommendation: graphicsRecommendation,
  });

  // 7. Date consistency
  const monthNamesPattern =
    "Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?";
  const monthYearRegex = new RegExp(`\\b(?:${monthNamesPattern})\\.?\\s*,?\\s*(?:19|20)\\d{2}\\b`, "gi");
  const numericDateRegex = /\b(?:0?[1-9]|1[0-2])[\/-](?:19|20)\d{2}\b|\b(?:19|20)\d{2}[\/-](?:0?[1-9]|1[0-2])\b/g;
  const monthYearCount = countRegex(text, monthYearRegex);
  const numericDateCount = countRegex(text, numericDateRegex);
  const textWithoutFullDates = text
    .replace(new RegExp(monthNamesPattern, "gi"), " ")
    .replace(/\b(?:0?[1-9]|1[0-2])[\/-](?:19|20)\d{2}\b/g, " ")
    .replace(/\b(?:19|20)\d{2}[\/-](?:0?[1-9]|1[0-2])\b/g, " ");
  const yearOnlyCount = countRegex(textWithoutFullDates, /\b(?:19|20)\d{2}\b/g);

  const dateStyles = [];
  if (monthYearCount > 0) dateStyles.push(`Month YYYY (${monthYearCount})`);
  if (numericDateCount > 0) dateStyles.push(`Numeric date (${numericDateCount})`);
  if (yearOnlyCount > 0) dateStyles.push(`Year only (${yearOnlyCount})`);

  const currentYear = new Date().getFullYear();
  const years = (text.match(/\b(?:19|20)\d{2}\b/g) || [])
    .map(Number)
    .filter((year) => year > currentYear + 1);
  const hasMixedMonthAndNumericDates =
    monthYearCount > 0 && numericDateCount > 0;
  let datesStatus = "pass";
  let datesScore = 100;
  let datesDetail =
    dateStyles.length === 1
      ? `Consistent date style detected: ${dateStyles[0]}.`
      : dateStyles.length > 1
        ? `Multiple date formats detected: ${dateStyles.join(", ")}.`
        : "No clear employment or education dates were detected.";
  let datesRecommendation;
  if (dateStyles.length === 0) {
    datesStatus = "warning";
    datesScore = 55;
    datesRecommendation =
      "Add clear start and end dates (for example, Jan 2022 – Present) to experience and education entries.";
  } else if (hasMixedMonthAndNumericDates) {
    datesStatus = "warning";
    datesScore = 55;
    datesRecommendation =
      "Use one consistent date format (for example, Jan 2023 – Present) throughout the resume.";
  }
  if (years.length > 0) {
    datesStatus = "warning";
    datesScore = Math.min(datesScore, 55);
    datesDetail += ` Future year${years.length === 1 ? "" : "s"} detected (${[...new Set(years)].join(", ")}).`;
    datesRecommendation =
      "Check all dates for accuracy and avoid future years unless they are genuinely planned.";
  }
  checks.push({
    id: "dateConsistency",
    label: "Date consistency",
    weight: 10,
    status: datesStatus,
    score: datesScore,
    detail: datesDetail,
    recommendation: datesRecommendation,
  });

  // 8. Headings
  const detectedHeadings = SECTION_DEFINITIONS.filter(
    (def) => sections[def.key]?.headingDetected,
  );
  const coreKeys = ["experience", "education", "skills"];
  const missingCore = coreKeys.filter((key) => !sections[key]?.headingDetected);
  let headingsStatus = "pass";
  let headingsScore = 100;
  let headingsDetail = `Standard section heading${detectedHeadings.length === 1 ? "" : "s"} detected: ${detectedHeadings.map((item) => item.label).join(", ") || "none"}.`;
  let headingsRecommendation;
  if (missingCore.length >= 2) {
    headingsStatus = "fail";
    headingsScore = 0;
    headingsDetail = `Missing standard heading${missingCore.length === 1 ? "" : "s"} for: ${missingCore.map((key) => SECTION_DEFINITIONS.find((def) => def.key === key).label).join(", ")}. Only detected: ${detectedHeadings.map((item) => item.label).join(", ") || "none"}.`;
    headingsRecommendation =
      "Use standard headings such as Summary, Experience, Education, Skills, Projects, and Certifications.";
  } else if (missingCore.length === 1 || !sections.summary?.headingDetected) {
    headingsStatus = "warning";
    headingsScore = 55;
    const missingLabels = missingCore.map((key) => SECTION_DEFINITIONS.find((def) => def.key === key).label);
    if (!sections.summary?.headingDetected) missingLabels.push("Professional Summary");
    headingsDetail = `Detected: ${detectedHeadings.map((item) => item.label).join(", ") || "none"}. Missing standard heading${missingLabels.length === 1 ? "" : "s"}: ${missingLabels.join(", ")}.`;
    headingsRecommendation =
      "Use standard headings such as Summary, Experience, Education, Skills, Projects, and Certifications.";
  }
  checks.push({
    id: "headings",
    label: "Section headings",
    weight: 10,
    status: headingsStatus,
    score: headingsScore,
    detail: headingsDetail,
    recommendation: headingsRecommendation,
  });

  const totalWeight = checks.reduce((sum, check) => sum + check.weight, 0);
  const weightedScore =
    totalWeight > 0
      ? checks.reduce((sum, check) => sum + check.score * check.weight, 0) / totalWeight
      : 0;

  return {
    score: clamp(weightedScore),
    checks: checks.map(({ weight: _weight, ...check }) => check),
  };
};

const buildFindings = (analysis) => {
  const { contact, sections, formatting, keywords, skills, experience, candidateName } = analysis;
  const critical = [];
  const improvements = [];
  const goodPractices = [];

  if (!contact.email) {
    critical.push({
      category: "Contact information",
      title: "Missing email address",
      detail: "No valid email address was detected in the resume text.",
      recommendation: "Add a professional email address near the top of the resume in plain text.",
    });
  }
  if (!contact.phone) {
    critical.push({
      category: "Contact information",
      title: "Missing phone number",
      detail: "No valid phone number was detected in the resume text.",
      recommendation: "Add a phone number with the correct country/area code near the top of the resume.",
    });
  }

  const structureCheck = formatting.checks.find((check) => check.id === "columnsAndTables");
  if (structureCheck?.status === "fail") {
    critical.push({
      category: "Formatting",
      title: "ATS-unfriendly layout detected",
      detail: structureCheck.detail,
      recommendation: structureCheck.recommendation,
    });
  }

  const extractionCheck = formatting.checks.find((check) => check.id === "unreadableExtraction");
  if (extractionCheck?.status === "fail") {
    critical.push({
      category: "Formatting",
      title: "Resume text could not be read reliably",
      detail: extractionCheck.detail,
      recommendation: extractionCheck.recommendation,
    });
  }

  if (!sections.skills) {
    critical.push({
      category: "Sections",
      title: "No skills section detected",
      detail: "A standard Skills section was not found, making it harder for ATS software to find relevant skills.",
      recommendation: "Add a Skills section using standard skill names that you genuinely have.",
    });
  }

  if (!sections.experience && !sections.projects) {
    critical.push({
      category: "Sections",
      title: "No experience or project evidence detected",
      detail: "Neither a standard Experience section nor a Projects section was found.",
      recommendation: "Add real work experience, internships, or projects that you actually completed.",
    });
  }

  if (!contact.name) {
    improvements.push({
      category: "Contact information",
      title: "Name not detected at the top",
      detail: "A clear candidate name was not found in the first lines of the resume.",
      recommendation: "Place your full name prominently at the top in plain text.",
    });
  }
  if (!contact.location) {
    improvements.push({
      category: "Contact information",
      title: "Location not detected",
      detail: "No city/state or location was found in the contact header.",
      recommendation: "Add your city and state/country (or Remote) if appropriate for the roles you target.",
    });
  }
  if (!contact.linkedin) {
    improvements.push({
      category: "Contact information",
      title: "LinkedIn profile not detected",
      detail: "No LinkedIn URL was found in the resume text.",
      recommendation: "Add your real LinkedIn profile URL if you have one.",
    });
  }
  if (!contact.website) {
    improvements.push({
      category: "Contact information",
      title: "Portfolio or website not detected",
      detail: "No personal website, portfolio, or GitHub link was found.",
      recommendation: "Add a relevant portfolio or GitHub URL if it strengthens your application.",
    });
  }

  const missingSectionRecommendations = {
    summary: {
      title: "Add a professional summary",
      detail: "No standard Summary/Profile heading was detected.",
      recommendation: "Add a concise 2–3 line summary describing your real experience and target role.",
    },
    experience: {
      title: "No standard experience section detected",
      detail: "Work experience content was not found under a standard Experience heading.",
      recommendation: "Add a standard Experience section with your real roles, dates, and achievements (or Projects if you are a fresher).",
    },
    education: {
      title: "No education section detected",
      detail: "Education content was not found under a standard Education heading.",
      recommendation: "Add an Education section with the degrees or programs you actually completed or are pursuing.",
    },
    projects: {
      title: "No projects section detected",
      detail: "No Projects section heading was found. This is optional if your experience already covers your work.",
      recommendation: "If you have relevant projects, add them under a standard Projects heading.",
    },
    certifications: {
      title: "No certifications section detected",
      detail: "No Certifications section heading was found. This is optional if you have none.",
      recommendation: "Only add certifications you have actually earned, including the issuer and year if known.",
    },
  };

  for (const key of ["summary", "experience", "education", "projects", "certifications"]) {
    if (!sections[key] && missingSectionRecommendations[key]) {
      improvements.push({
        category: "Sections",
        ...missingSectionRecommendations[key],
      });
    }
  }

  if (!keywords.hasJobDescription) {
    improvements.push({
      category: "Job match",
      title: "No job description provided",
      detail: "Keyword and skills comparison against a specific role could not be calculated.",
      recommendation: "Add a job description to see matched and missing keywords for that role.",
    });
  } else {
    if (keywords.missing.length > 0) {
      const missingPreview = keywords.missing.slice(0, 8).join(", ");
      improvements.push({
        category: "Job match",
        title: "Job-description keyword gaps",
        detail: `The job description mentions ${keywords.missing.length} keyword${keywords.missing.length === 1 ? "" : "s"} not found in your resume, including: ${missingPreview}${keywords.missing.length > 8 ? "…" : ""}.`,
        recommendation:
          "Review these as factual gaps only. If you genuinely have that skill or experience, make it clear in the relevant section; do not add skills or experience you do not possess.",
      });
    }
    if (skills.missingSkills.length > 0) {
      improvements.push({
        category: "Skills",
        title: "Skills mentioned in the job description are not on the resume",
        detail: `Not found in your resume: ${skills.missingSkills.slice(0, 10).join(", ")}${skills.missingSkills.length > 10 ? "…" : ""}.`,
        recommendation:
          "Do not claim skills you do not have. If any of these are genuine strengths, add them using standard names in your Skills section or show them through real experience.",
      });
    }
    if (keywords.coverage !== null && keywords.coverage < 60) {
      improvements.push({
        category: "Job match",
        title: "Low keyword coverage",
        detail: `Only ${keywords.coverage}% of the weighted job-description keywords were found in your resume.`,
        recommendation:
          "Emphasize the skills and experience you genuinely have using language that reflects the role, without copying requirements you do not meet.",
      });
    }
  }

  if (!keywords.hasJobDescription && skills.resumeSkills.length < 5) {
    improvements.push({
      category: "Skills",
      title: "Few recognizable skills detected",
      detail: `Only ${skills.resumeSkills.length} recognizable skill${skills.resumeSkills.length === 1 ? "" : "s"} were found in the resume text.`,
      recommendation: "List your genuine technical, tool, and soft skills using standard names in a Skills section.",
    });
  }

  if (experience.experiencePresent) {
    if (experience.bulletCount > 0 && experience.actionVerbRatio < 50) {
      improvements.push({
        category: "Experience",
        title: "Weak action verbs in experience bullets",
        detail: `${experience.actionVerbBullets} of ${experience.bulletCount} bullets start with a strong action verb (${experience.actionVerbRatio}%).`,
        recommendation: "Start your real achievement bullets with strong verbs such as Built, Led, Improved, or Delivered.",
      });
    }
    if (experience.bulletCount > 0 && experience.quantifiedRatio < 50) {
      improvements.push({
        category: "Experience",
        title: "Add measurable impact where available",
        detail: `${experience.quantifiedBullets} of ${experience.bulletCount} bullets include a measurable result (${experience.quantifiedRatio}%).`,
        recommendation: "Where you have real numbers, add metrics such as percentages, time saved, revenue, users, or scale.",
      });
    }
    if (experience.dateRangeCount === 0) {
      improvements.push({
        category: "Experience",
        title: "Experience dates not clearly detected",
        detail: "No clear year/month date ranges were found under the experience section.",
        recommendation: "Add accurate start and end dates for each role (for example, Jan 2022 – Present).",
      });
    }
  }

  for (const check of formatting.checks) {
    if (check.status === "warning" || check.status === "fail") {
      if (check.id === "unreadableExtraction" || check.id === "columnsAndTables") continue;
      improvements.push({
        category: "Formatting",
        title: check.label,
        detail: check.detail,
        recommendation: check.recommendation,
      });
    }
  }

  if (candidateName) {
    goodPractices.push({
      category: "Contact information",
      title: "Name is clearly visible",
      detail: `${candidateName} appears in the resume header.`,
    });
  }
  if (contact.email) {
    goodPractices.push({
      category: "Contact information",
      title: "Professional email found",
      detail: "A valid email address is present in the resume.",
    });
  }
  if (contact.phone) {
    goodPractices.push({
      category: "Contact information",
      title: "Phone number found",
      detail: "A phone number was detected in the resume.",
    });
  }
  if (contact.linkedin || contact.website) {
    goodPractices.push({
      category: "Contact information",
      title: "Online profile or portfolio included",
      detail: [contact.linkedin, contact.website].filter(Boolean).join(" · "),
    });
  }
  for (const key of ["summary", "experience", "education", "skills", "projects", "certifications"]) {
    if (sections[key]) {
      const def = SECTION_DEFINITIONS.find((item) => item.key === key);
      goodPractices.push({
        category: "Sections",
        title: `${def.label} section found`,
        detail: `A standard ${def.label} heading with content was detected.`,
      });
    }
  }
  if (structureCheck?.status === "pass") {
    goodPractices.push({
      category: "Formatting",
      title: "ATS-friendly structure",
      detail: structureCheck.detail,
    });
  }
  const fontsCheck = formatting.checks.find((check) => check.id === "fonts");
  if (fontsCheck?.status === "pass") {
    goodPractices.push({
      category: "Formatting",
      title: "Standard fonts detected",
      detail: fontsCheck.detail,
    });
  }
  const datesCheck = formatting.checks.find((check) => check.id === "dateConsistency");
  if (datesCheck?.status === "pass") {
    goodPractices.push({
      category: "Formatting",
      title: "Consistent date formatting",
      detail: datesCheck.detail,
    });
  }
  if (experience.actionVerbBullets > 0) {
    goodPractices.push({
      category: "Experience",
      title: "Strong action verbs used",
      detail: `${experience.actionVerbBullets} experience bullet${experience.actionVerbBullets === 1 ? "" : "s"} start with an action verb.`,
    });
  }
  if (experience.quantifiedBullets > 0) {
    goodPractices.push({
      category: "Experience",
      title: "Measurable achievements included",
      detail: `${experience.quantifiedBullets} experience bullet${experience.quantifiedBullets === 1 ? "" : "s"} include quantifiable results.`,
    });
  }
  if (skills.resumeSkills.length >= 5) {
    goodPractices.push({
      category: "Skills",
      title: "Recognizable skills included",
      detail: `${skills.resumeSkills.length} recognized skills detected, including ${skills.resumeSkills.slice(0, 6).map((skill) => skill.name).join(", ")}.`,
    });
  }
  if (keywords.hasJobDescription && keywords.coverage !== null && keywords.coverage >= 60) {
    goodPractices.push({
      category: "Job match",
      title: "Good keyword alignment",
      detail: `${keywords.coverage}% weighted keyword coverage for the provided job description.`,
    });
  }
  if (keywords.hasJobDescription && skills.matchedSkills.length > 0) {
    goodPractices.push({
      category: "Job match",
      title: "Relevant skills matched",
      detail: `Matched skills from the job description: ${skills.matchedSkills.slice(0, 8).join(", ")}.`,
    });
  }
  if (goodPractices.length === 0) {
    goodPractices.push({
      category: "General",
      title: "Text was extracted successfully",
      detail: "The uploaded document contained readable text that could be analyzed.",
    });
  }

  return {
    critical: critical.slice(0, 12),
    improvements: improvements.slice(0, 20),
    goodPractices: goodPractices.slice(0, 14),
  };
};

const scoreBand = (score) => {
  if (score >= 85) return { label: "Strong ATS readiness", tone: "strong" };
  if (score >= 70) return { label: "Good — a few improvements", tone: "good" };
  if (score >= 50) return { label: "Needs improvement", tone: "fair" };
  return { label: "Significant improvements needed", tone: "weak" };
};

export const analyzeResumeContent = ({
  text,
  hints = {},
  jobDescription = "",
  jobTitle = "",
}) => {
  const resumeText = String(text || "").trim();
  const normalizedText = resumeText.replace(/\r\n?/g, "\n");
  const cleanedJobDescription = String(jobDescription || "").trim();
  const cleanedJobTitle = String(jobTitle || "").trim();
  const sectionMap = detectSections(normalizedText);

  const contact = extractContactInfo(normalizedText);

  const sectionWeights = SECTION_DEFINITIONS.map((def) => {
    const section = sectionMap[def.key];
    return {
      key: def.key,
      label: def.label,
      present: Boolean(section?.present),
      headingDetected: Boolean(section?.headingDetected),
      wordCount: section?.wordCount || 0,
      summary: section?.present
        ? `${def.label} detected (${section.wordCount} word${section.wordCount === 1 ? "" : "s"}).`
        : `No standard ${def.label} section detected.`,
    };
  });

  const sectionsPresentMap = Object.fromEntries(
    sectionWeights.map((item) => [item.key, item.present]),
  );
  const sectionScore = clamp(
    SECTION_DEFINITIONS.reduce(
      (total, def) => total + (sectionsPresentMap[def.key] ? def.weight : 0),
      0,
    ),
  );
  const detectedSectionCount = sectionWeights.filter((item) => item.present).length;

  const formatting = analyzeFormatting(normalizedText, hints, sectionMap);

  // First pass to get JD keyword list for experience relevance.
  const hasJobDescription = cleanedJobDescription.length > 0;
  const jobRequirements = hasJobDescription
    ? extractJobRequirements(cleanedJobDescription, cleanedJobTitle)
    : { jdSkills: [], keywords: [] };

  const experienceMetrics = analyzeExperience(
    sectionMap,
    jobRequirements.keywords,
    hasJobDescription,
  );

  const { keywordResult, skillResult } = analyzeKeywordsAndSkills(
    normalizedText,
    cleanedJobDescription,
    cleanedJobTitle,
    sectionMap,
    experienceMetrics,
  );
  // Ensure the experience relevance used the same matched keyword definitions.
  // (Both calls are deterministic and operate on the same keyword list.)

  const categories = [
    {
      key: "formatting",
      label: "Formatting & Parsing",
      score: formatting.score,
      weight: CATEGORY_WEIGHTS.formatting,
      summary:
        formatting.score >= 85
          ? "The document structure looks ATS-friendly."
          : formatting.score >= 65
            ? "A few formatting issues may affect ATS parsing."
            : "Formatting issues are likely to hurt ATS parsing.",
    },
    {
      key: "keywords",
      label: hasJobDescription ? "Keyword Match" : "Keyword Strength",
      score: keywordResult.score,
      weight: CATEGORY_WEIGHTS.keywords,
      summary: keywordResult.summary,
    },
    {
      key: "skills",
      label: hasJobDescription ? "Skills Match" : "Skills Coverage",
      score: skillResult.score,
      weight: CATEGORY_WEIGHTS.skills,
      summary: skillResult.summary,
    },
    {
      key: "experience",
      label: "Experience Relevance",
      score: experienceMetrics.score,
      weight: CATEGORY_WEIGHTS.experience,
      summary: experienceMetrics.experiencePresent
        ? experienceMetrics.relevanceCoverage !== null
          ? `${experienceMetrics.bulletCount} bullet${experienceMetrics.bulletCount === 1 ? "" : "s"} with ${experienceMetrics.quantifiedBullets} quantified result${experienceMetrics.quantifiedBullets === 1 ? "" : "s"}; ${experienceMetrics.relevanceCoverage}% weighted keyword presence in experience.`
          : `${experienceMetrics.bulletCount} bullet${experienceMetrics.bulletCount === 1 ? "" : "s"} with ${experienceMetrics.actionVerbBullets} strong action verb${experienceMetrics.actionVerbBullets === 1 ? "" : "s"} and ${experienceMetrics.quantifiedBullets} quantified result${experienceMetrics.quantifiedBullets === 1 ? "" : "s"}.`
        : "No standard experience section was detected.",
    },
    {
      key: "sections",
      label: "Section Completeness",
      score: sectionScore,
      weight: CATEGORY_WEIGHTS.sections,
      summary: `${detectedSectionCount} of ${SECTION_DEFINITIONS.length} key resume sections detected.`,
    },
    {
      key: "contact",
      label: "Contact Information",
      score: contact.score,
      weight: CATEGORY_WEIGHTS.contact,
      summary: `${contact.presentFields.length} of 6 key contact details found${contact.missingLabels.length ? `; missing: ${contact.missingLabels.join(", ")}` : "."}`,
    },
  ];

  const overallScore = clamp(
    categories.reduce(
      (total, category) => total + category.score * (category.weight / 100),
      0,
    ),
  );
  const band = scoreBand(overallScore);

  const reportCore = {
    contact,
    sections: sectionMap,
    formatting,
    keywords: keywordResult,
    skills: skillResult,
    experience: experienceMetrics,
    candidateName: contact.name,
  };

  const findings = buildFindings(reportCore);

  const sectionsOutput = {
    score: sectionScore,
    detectedCount: detectedSectionCount,
    totalCount: SECTION_DEFINITIONS.length,
    items: sectionWeights,
  };

  return {
    overallScore,
    verdict: band.label,
    verdictTone: band.tone,
    categories,
    personalInfo: {
      name: contact.name,
      email: contact.email,
      phone: contact.phone,
      location: contact.location,
      linkedin: contact.linkedin,
      website: contact.website,
      presentFields: contact.presentFields,
      missingFields: contact.missingFields,
      missingLabels: contact.missingLabels,
      score: contact.score,
    },
    sections: sectionsOutput,
    keywords: keywordResult,
    skills: skillResult,
    experience: experienceMetrics,
    formatting,
    issues: findings,
    stats: {
      wordCount: countWords(normalizedText),
      characterCount: normalizedText.length,
      pageCount: Number(hints?.pageCount || 1),
      pageCountEstimated: Boolean(hints?.pageCountEstimated),
      detectedSkillsCount: skillResult.resumeSkills.length,
    },
    meta: {
      hasJobDescription,
      jobTitle: cleanedJobTitle,
      analyzedAt: new Date().toISOString(),
      engineVersion: "1.0",
    },
    disclaimer: ATS_DISCLAIMER,
  };
};
