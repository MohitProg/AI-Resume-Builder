import mongoose from "mongoose";

const userAiModelSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    modelId: {
      type: String,
      required: true,
      default: "gemini-2.5-flash",
      trim: true,
    },
    modelName: {
      type: String,
      default: "Gemini 2.5 Flash",
      trim: true,
    },
    provider: {
      type: String,
      default: "Google AI",
      trim: true,
    },
    speed: {
      type: String,
      default: "Ultra-Fast",
    },
    isFree: {
      type: Boolean,
      default: true,
    },
    description: {
      type: String,
      default: "High-efficiency model configured for ATS resume generation.",
    },
    intendedUse: {
      type: String,
      default: "End-to-end resume generation and layout formatting.",
    },
  },
  { timestamps: true }
);

const UserAiModel =
  mongoose.models.UserAiModel || mongoose.model("UserAiModel", userAiModelSchema);

export default UserAiModel;
