import crypto from "node:crypto";
import mongoose from "mongoose";
import AtsReport from "../models/atsReport.model.js";
import { analyzeAtsSchema, reanalyzeAtsSchema } from "../validators/ats.validator.js";
import { validationErrorResponse } from "../validators/validation.js";
import {
  AtsExtractionError,
  MAX_RESUME_FILE_BYTES,
  validateAndExtractResumeFile,
} from "../services/ats/extractResumeFile.js";
import { analyzeResumeContent } from "../services/ats/analyzeResume.js";

const MAX_TEXT_STORED = 20000;

const hashBuffer = (buffer) =>
  crypto.createHash("sha256").update(buffer).digest("hex");

const summarizeReport = (report) => ({
  id: report._id,
  fileName: report.fileName,
  fileType: report.fileType,
  fileSize: report.fileSize,
  resumeHash: report.resumeHash,
  jobTitle: report.jobTitle || "",
  jobDescription: report.jobDescription || "",
  overallScore: report.overallScore,
  verdict: report.verdict,
  categories: report.analysis?.categories || [],
  stats: report.analysis?.stats || null,
  hasJobDescription: Boolean(report.analysis?.meta?.hasJobDescription),
  createdAt: report.createdAt,
  updatedAt: report.updatedAt,
});

const serializeReport = (report) => ({
  id: report._id,
  fileName: report.fileName,
  fileType: report.fileType,
  fileSize: report.fileSize,
  resumeHash: report.resumeHash,
  jobTitle: report.jobTitle || "",
  jobDescription: report.jobDescription || "",
  overallScore: report.overallScore,
  verdict: report.verdict,
  analysis: report.analysis,
  createdAt: report.createdAt,
  updatedAt: report.updatedAt,
});

export const AnalyzeAtsResume = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required to analyze a resume",
      });
    }

    const parsed = analyzeAtsSchema.safeParse({
      jobDescription: req.body?.jobDescription ?? "",
      jobTitle: req.body?.jobTitle ?? "",
    });
    if (!parsed.success) {
      return validationErrorResponse(res, parsed.error);
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please choose a resume file to analyze (PDF or DOCX).",
        fieldErrors: { resume: "Please choose a resume file to analyze (PDF or DOCX)." },
      });
    }

    if (req.file.size > MAX_RESUME_FILE_BYTES) {
      return res.status(413).json({
        success: false,
        message: "File is too large. Maximum size is 5 MB.",
        fieldErrors: { resume: "File is too large. Maximum size is 5 MB." },
      });
    }

    const extracted = await validateAndExtractResumeFile(req.file);
    const { jobDescription, jobTitle } = parsed.data;

    const analysis = analyzeResumeContent({
      text: extracted.text,
      hints: extracted.formattingHints,
      jobDescription,
      jobTitle,
    });

    let savedReport;
    try {
      savedReport = await AtsReport.create({
        userId,
        fileName: extracted.fileName,
        fileType: extracted.fileType,
        fileSize: extracted.fileSize,
        resumeHash: hashBuffer(req.file.buffer),
        resumeText: extracted.text.slice(0, MAX_TEXT_STORED),
        extractionHints: extracted.formattingHints,
        jobTitle,
        jobDescription,
        overallScore: analysis.overallScore,
        verdict: analysis.verdict,
        analysis,
      });
    } catch (dbError) {
      console.error("Error saving ATS report:", dbError.message);
      return res.status(503).json({
        success: false,
        message:
          "The analysis completed but could not be saved right now. Please try again.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Resume analyzed successfully",
      data: serializeReport(savedReport),
    });
  } catch (error) {
    if (error instanceof AtsExtractionError) {
      return res.status(error.statusCode || 422).json({
        success: false,
        message: error.message,
        code: error.code,
        fieldErrors: { resume: error.message },
      });
    }

    const message = String(error?.message || "");
    if (/Missing multipart|Unexpected field|Multipart/i.test(message)) {
      return res.status(400).json({
        success: false,
        message: "Invalid upload. Attach a PDF or DOCX file in the 'resume' field.",
        fieldErrors: { resume: "Invalid upload. Attach a PDF or DOCX file." },
      });
    }

    console.error("Error analyzing resume for ATS:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to analyze the resume right now. Please try again.",
    });
  }
};

export const ListAtsReports = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required to view reports",
      });
    }

    const reports = await AtsReport.find({ userId })
      .sort({ createdAt: -1 })
      .select(
        "fileName fileType fileSize resumeHash jobTitle jobDescription overallScore verdict analysis.categories analysis.stats analysis.meta createdAt updatedAt",
      )
      .lean();

    return res.status(200).json({
      success: true,
      message: "ATS reports fetched successfully",
      data: reports.map(summarizeReport),
    });
  } catch (error) {
    console.error("Error fetching ATS reports:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load saved reports right now.",
    });
  }
};

export const GetAtsReport = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required to view this report",
      });
    }

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report id",
      });
    }

    const report = await AtsReport.findById(id).lean();
    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }
    if (report.userId !== userId) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized to view this report",
      });
    }

    return res.status(200).json({
      success: true,
      message: "ATS report fetched successfully",
      data: serializeReport(report),
    });
  } catch (error) {
    console.error("Error fetching ATS report:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load the report right now.",
    });
  }
};

export const DeleteAtsReport = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required to delete a report",
      });
    }

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report id",
      });
    }

    const report = await AtsReport.findById(id).lean();
    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }
    if (report.userId !== userId) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized to delete this report",
      });
    }

    await AtsReport.deleteOne({ _id: id, userId });

    return res.status(200).json({
      success: true,
      message: "Report deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting ATS report:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to delete the report right now.",
    });
  }
};

export const ReanalyzeAtsReport = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required to re-analyze a report",
      });
    }

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report id",
      });
    }

    const report = await AtsReport.findById(id).lean();
    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }
    if (report.userId !== userId) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized to re-analyze this report",
      });
    }

    const parsed = reanalyzeAtsSchema.safeParse({
      jobDescription: req.body?.jobDescription,
      jobTitle: req.body?.jobTitle,
    });
    if (!parsed.success) {
      return validationErrorResponse(res, parsed.error);
    }

    const jobDescription =
      parsed.data.jobDescription !== undefined
        ? parsed.data.jobDescription
        : report.jobDescription || "";
    const jobTitle =
      parsed.data.jobTitle !== undefined
        ? parsed.data.jobTitle
        : report.jobTitle || "";

    const analysis = analyzeResumeContent({
      text: report.resumeText,
      hints: report.extractionHints || {},
      jobDescription,
      jobTitle,
    });

    // Saving re-analysis as a new report keeps prior reports intact for
    // comparison of the same resume across different job descriptions.
    const newReport = await AtsReport.create({
      userId,
      fileName: report.fileName,
      fileType: report.fileType,
      fileSize: report.fileSize,
      resumeHash: report.resumeHash,
      resumeText: report.resumeText,
      extractionHints: report.extractionHints || {},
      jobTitle,
      jobDescription,
      overallScore: analysis.overallScore,
      verdict: analysis.verdict,
      analysis,
    });

    return res.status(201).json({
      success: true,
      message: "Resume re-analyzed successfully",
      data: serializeReport(newReport),
    });
  } catch (error) {
    console.error("Error re-analyzing ATS report:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to re-analyze the report right now. Please try again.",
    });
  }
};

const reportComparisonShape = (report) => {
  const analysis = report.analysis || {};
  return {
    id: report._id,
    fileName: report.fileName,
    jobTitle: report.jobTitle || "",
    jobDescriptionPreview: String(report.jobDescription || "").slice(0, 400),
    overallScore: report.overallScore,
    verdict: report.verdict,
    createdAt: report.createdAt,
    categories: (analysis.categories || []).map((category) => ({
      key: category.key,
      label: category.label,
      score: category.score,
      summary: category.summary,
    })),
    keywords: {
      hasJobDescription: Boolean(analysis.keywords?.hasJobDescription),
      coverage: analysis.keywords?.coverage ?? null,
      matched: analysis.keywords?.matched || [],
      missing: analysis.keywords?.missing || [],
      summary: analysis.keywords?.summary || "",
    },
    skills: {
      coverage: analysis.skills?.coverage ?? null,
      matchedSkills: analysis.skills?.matchedSkills || [],
      missingSkills: analysis.skills?.missingSkills || [],
      summary: analysis.skills?.summary || "",
    },
  };
};

export const CompareAtsReports = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required to compare reports",
      });
    }

    const baseId = String(req.query.base || "").trim();
    const targetId = String(req.query.target || "").trim();

    const fieldErrors = {};
    if (!baseId) fieldErrors.base = "Select the first report to compare";
    if (!targetId) fieldErrors.target = "Select the second report to compare";
    if (baseId && !mongoose.isValidObjectId(baseId)) {
      fieldErrors.base = "Invalid first report id";
    }
    if (targetId && !mongoose.isValidObjectId(targetId)) {
      fieldErrors.target = "Invalid second report id";
    }
    if (baseId && targetId && baseId === targetId) {
      fieldErrors.target = "Select two different reports to compare";
    }
    if (Object.keys(fieldErrors).length > 0) {
      return res.status(400).json({
        success: false,
        message: Object.values(fieldErrors)[0],
        fieldErrors,
      });
    }

    const [baseReport, targetReport] = await Promise.all([
      AtsReport.findOne({ _id: baseId, userId }).lean(),
      AtsReport.findOne({ _id: targetId, userId }).lean(),
    ]);

    if (!baseReport || !targetReport) {
      return res.status(404).json({
        success: false,
        message: "One or both selected reports could not be found",
      });
    }

    if (baseReport.resumeHash !== targetReport.resumeHash) {
      return res.status(400).json({
        success: false,
        message:
          "Comparison is only available for reports created from the same resume file. Upload the same resume with different job descriptions to compare them.",
      });
    }

    const base = reportComparisonShape(baseReport);
    const target = reportComparisonShape(targetReport);

    const categoryKeys = Array.from(
      new Set([
        ...base.categories.map((item) => item.key),
        ...target.categories.map((item) => item.key),
      ]),
    );
    const categoryDeltas = categoryKeys.map((key) => {
      const baseCategory = base.categories.find((item) => item.key === key);
      const targetCategory = target.categories.find((item) => item.key === key);
      const baseScore = baseCategory?.score ?? 0;
      const targetScore = targetCategory?.score ?? 0;
      return {
        key,
        label: targetCategory?.label || baseCategory?.label || key,
        baseScore,
        targetScore,
        delta: targetScore - baseScore,
      };
    });

    const baseMatched = new Set(base.keywords.matched.map((item) => item.toLowerCase()));
    const targetMatched = new Set(target.keywords.matched.map((item) => item.toLowerCase()));

    const keywordDiff = {
      newlyMatched: target.keywords.matched.filter(
        (item) => !baseMatched.has(item.toLowerCase()),
      ),
      noLongerMatched: base.keywords.matched.filter(
        (item) => !targetMatched.has(item.toLowerCase()),
      ),
      stillMissing: target.keywords.missing.filter(
        (item) => !targetMatched.has(item.toLowerCase()),
      ),
    };

    const baseSkills = new Set(base.skills.matchedSkills.map((item) => item.toLowerCase()));
    const targetSkills = new Set(
      target.skills.matchedSkills.map((item) => item.toLowerCase()),
    );
    const skillDiff = {
      newlyMatched: target.skills.matchedSkills.filter(
        (item) => !baseSkills.has(item.toLowerCase()),
      ),
      noLongerMatched: base.skills.matchedSkills.filter(
        (item) => !targetSkills.has(item.toLowerCase()),
      ),
    };

    return res.status(200).json({
      success: true,
      message: "Reports compared successfully",
      data: {
        sameResume: true,
        base,
        target,
        delta: {
          overallScore: target.overallScore - base.overallScore,
          keywordCoverage:
            base.keywords.coverage !== null && target.keywords.coverage !== null
              ? target.keywords.coverage - base.keywords.coverage
              : null,
          skillsCoverage:
            base.skills.coverage !== null && target.skills.coverage !== null
              ? target.skills.coverage - base.skills.coverage
              : null,
          categories: categoryDeltas,
        },
        keywordDiff,
        skillDiff,
      },
    });
  } catch (error) {
    console.error("Error comparing ATS reports:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to compare reports right now. Please try again.",
    });
  }
};
