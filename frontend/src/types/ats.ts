export type AtsTone = "strong" | "good" | "fair" | "weak";
export type AtsCheckStatus = "pass" | "warning" | "fail" | "info";

export interface AtsCategory {
  key: string;
  label: string;
  score: number;
  weight: number;
  summary: string;
}

export interface AtsContactInfo {
  name: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  website: string;
  presentFields: string[];
  missingFields: string[];
  missingLabels: string[];
  score: number;
}

export interface AtsSectionItem {
  key: string;
  label: string;
  present: boolean;
  headingDetected: boolean;
  wordCount: number;
  summary: string;
}

export interface AtsSections {
  score: number;
  detectedCount: number;
  totalCount: number;
  items: AtsSectionItem[];
}

export interface AtsFormattingCheck {
  id: string;
  label: string;
  status: AtsCheckStatus;
  score: number;
  detail: string;
  recommendation?: string;
}

export interface AtsFormatting {
  score: number;
  checks: AtsFormattingCheck[];
}

export interface AtsJobKeyword {
  term: string;
  normalized: string;
  kind: "skill" | "keyword";
  importance: "high" | "normal";
  countInJD: number;
  matched: boolean;
  resumeCount: number;
}

export interface AtsKeywords {
  hasJobDescription: boolean;
  coverage: number | null;
  score: number;
  totalKeywords: number;
  matchedCount: number;
  matched: string[];
  missing: string[];
  jobKeywords: AtsJobKeyword[];
  resumeKeywords: string[];
  summary: string;
}

export interface AtsResumeSkill {
  name: string;
  category: string;
  count: number;
}

export interface AtsJdSkill {
  name: string;
  category: string;
  countInJD: number;
  matched: boolean;
  resumeCount: number;
}

export interface AtsSkills {
  score: number;
  coverage: number | null;
  resumeSkills: AtsResumeSkill[];
  matchedSkills: string[];
  missingSkills: string[];
  jdSkills: AtsJdSkill[];
  summary: string;
}

export interface AtsExperience {
  score: number;
  experiencePresent: boolean;
  bulletCount: number;
  actionVerbBullets: number;
  quantifiedBullets: number;
  actionVerbRatio: number;
  quantifiedRatio: number;
  dateRangeCount: number;
  rolesCount: number;
  relevanceCoverage: number | null;
  notes: string[];
}

export interface AtsFinding {
  category: string;
  title: string;
  detail: string;
  recommendation?: string;
}

export interface AtsIssues {
  critical: AtsFinding[];
  improvements: AtsFinding[];
  goodPractices: AtsFinding[];
}

export interface AtsStats {
  wordCount: number;
  characterCount: number;
  pageCount: number;
  pageCountEstimated: boolean;
  detectedSkillsCount: number;
}

export interface AtsMeta {
  hasJobDescription: boolean;
  jobTitle: string;
  analyzedAt: string;
  engineVersion: string;
}

export interface AtsAnalysis {
  overallScore: number;
  verdict: string;
  verdictTone: AtsTone;
  categories: AtsCategory[];
  personalInfo: AtsContactInfo;
  sections: AtsSections;
  keywords: AtsKeywords;
  skills: AtsSkills;
  experience: AtsExperience;
  formatting: AtsFormatting;
  issues: AtsIssues;
  stats: AtsStats;
  meta: AtsMeta;
  disclaimer: string;
}

export interface AtsReportSummary {
  id: string;
  fileName: string;
  fileType: "pdf" | "docx";
  fileSize: number;
  resumeHash: string;
  jobTitle: string;
  jobDescription: string;
  overallScore: number;
  verdict: string;
  categories: AtsCategory[];
  stats: AtsStats | null;
  hasJobDescription: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AtsReport extends AtsReportSummary {
  analysis: AtsAnalysis;
}

export interface AtsReportPayload {
  success: boolean;
  message: string;
  data: AtsReport;
}

export interface AtsReportsPayload {
  success: boolean;
  message: string;
  data: AtsReportSummary[];
}

export interface AtsCompareSide {
  id: string;
  fileName: string;
  jobTitle: string;
  jobDescriptionPreview: string;
  overallScore: number;
  verdict: string;
  createdAt: string;
  categories: Array<{ key: string; label: string; score: number; summary: string }>;
  keywords: {
    hasJobDescription: boolean;
    coverage: number | null;
    matched: string[];
    missing: string[];
    summary: string;
  };
  skills: {
    coverage: number | null;
    matchedSkills: string[];
    missingSkills: string[];
    summary: string;
  };
}

export interface AtsComparison {
  sameResume: boolean;
  base: AtsCompareSide;
  target: AtsCompareSide;
  delta: {
    overallScore: number;
    keywordCoverage: number | null;
    skillsCoverage: number | null;
    categories: Array<{
      key: string;
      label: string;
      baseScore: number;
      targetScore: number;
      delta: number;
    }>;
  };
  keywordDiff: {
    newlyMatched: string[];
    noLongerMatched: string[];
    stillMissing: string[];
  };
  skillDiff: {
    newlyMatched: string[];
    noLongerMatched: string[];
  };
}
