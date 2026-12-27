import mongoose from "mongoose";
import Template from "../models/template.model.js";
import { createTemplateSchema } from "../validators/template.validator.js";
import { validationErrorResponse } from "../validators/validation.js";

export const CreateCustomTemplate = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required to create a template",
      });
    }

    const parsed = createTemplateSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return validationErrorResponse(res, parsed.error);
    }

    const templateData = parsed.data;

    const newTemplate = await Template.create({
      name: templateData.name,
      category: templateData.category || "Custom",
      badge: templateData.badge || "User Custom",
      atsScore: templateData.atsScore ?? 98,
      description: templateData.description,
      recommendedFor:
        templateData.recommendedFor || "Custom tailored roles",
      accentColor: templateData.accentColor || "#d97706",
      secondaryColor: templateData.secondaryColor || "#78350f",
      fontHeading: templateData.fontHeading || "Inter, sans-serif",
      fontBody: templateData.fontBody || "Inter, sans-serif",
      features:
        templateData.features && templateData.features.length > 0
          ? templateData.features
          : ["Custom ATS-optimized layout", "User-defined styling"],
      aiPromptInstructions: templateData.aiPromptInstructions,
      userId,
      isCustom: true,
    });

    return res.status(201).json({
      success: true,
      message: "Custom template created and saved successfully",
      data: newTemplate,
    });
  } catch (error) {
    console.error("Error creating custom template:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to create custom template",
    });
  }
};

export const GetUserTemplates = async (req, res) => {
  try {
    const userId = req.user?.id;
    const query = userId
      ? { $or: [{ userId }, { userId: null, isCustom: { $ne: true } }] }
      : { userId: null, isCustom: { $ne: true } };

    const templates = await Template.find(query).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Templates fetched successfully",
      data: templates,
    });
  } catch (error) {
    console.error("Error fetching templates:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch templates",
    });
  }
};

export const DeleteCustomTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required to delete a template",
      });
    }

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid template id",
      });
    }

    const template = await Template.findById(id);
    if (!template) {
      return res.status(404).json({
        success: false,
        message: "Template not found",
      });
    }

    if (!template.isCustom || !template.userId) {
      return res.status(403).json({
        success: false,
        message: "Predefined system templates cannot be deleted",
      });
    }

    if (template.userId !== userId) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized to delete this template",
      });
    }

    await Template.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Template deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting template:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to delete template",
    });
  }
};
