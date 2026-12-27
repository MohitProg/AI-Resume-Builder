import mongoose from "mongoose";

const atsReportSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    fileName: {
      type: String,
      required: true,
      trim: true,
    },
    fileType: {
      type: String,
      enum: ["pdf", "docx"],
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
      min: 0,
    },
    resumeHash: {
      type: String,
      required: true,
      index: true,
    },
    resumeText: {
      type: String,
      required: true,
    },
    extractionHints: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    jobTitle: {
      type: String,
      default: "",
      trim: true,
    },
    jobDescription: {
      type: String,
      default: "",
    },
    overallScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    verdict: {
      type: String,
      default: "",
    },
    analysis: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
  },
  { timestamps: true },
);

atsReportSchema.index({ userId: 1, createdAt: -1 });
atsReportSchema.index({ userId: 1, resumeHash: 1, createdAt: -1 });

const AtsReport =
  mongoose.models.AtsReport || mongoose.model("AtsReport", atsReportSchema);

export default AtsReport;
