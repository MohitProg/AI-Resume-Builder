import mongoose from "mongoose";

const templateSchema = new mongoose.Schema(
  {
    templateKey: {
      type: String,
      default: null,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      default: "Custom",
      trim: true,
    },
    badge: {
      type: String,
      default: "User Custom",
      trim: true,
    },
    atsScore: {
      type: Number,
      default: 98,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    recommendedFor: {
      type: String,
      default: "General Professionals & Custom Roles",
      trim: true,
    },
    accentColor: {
      type: String,
      default: "#d97706",
    },
    secondaryColor: {
      type: String,
      default: "#78350f",
    },
    fontHeading: {
      type: String,
      default: "Inter, sans-serif",
    },
    fontBody: {
      type: String,
      default: "Inter, sans-serif",
    },
    features: {
      type: [String],
      default: ["Custom ATS-optimized layout", "User-defined styling instructions"],
    },
    aiPromptInstructions: {
      type: String,
      required: true,
    },
    userId: {
      type: String,
      default: null,
    },
    isCustom: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const Template = mongoose.models.Template || mongoose.model("Template", templateSchema);

export default Template;
