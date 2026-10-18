import Template from "../models/template.model.js";

export const CreateCustomTemplate = async (req, res) => {
  try {
    const userId = req.user?.id;
    const {
      name,
      category,
      badge,
      atsScore,
      description,
      recommendedFor,
      accentColor,
      secondaryColor,
      fontHeading,
      fontBody,
      features,
      aiPromptInstructions,
    } = req.body;

    if (!name || !description || !aiPromptInstructions) {
      return res.status(400).json({
        success: false,
        message: "Template name, description, and AI prompt instructions are required.",
      });
    }

    const newTemplate = await Template.create({
      name,
      category: category || "Custom",
      badge: badge || "User Custom",
      atsScore: atsScore || 98,
      description,
      recommendedFor: recommendedFor || "Custom tailored roles",
      accentColor: accentColor || "#d97706",
      secondaryColor: secondaryColor || "#78350f",
      fontHeading: fontHeading || "Inter, sans-serif",
      fontBody: fontBody || "Inter, sans-serif",
      features: features && features.length > 0 ? features : ["Custom ATS-optimized layout", "User-defined styling"],
      aiPromptInstructions,
      userId: userId || null,
      isCustom: true,
    });

    return res.status(201).json({
      success: true,
      message: "Custom template created and saved successfully",
      data: newTemplate,
    });
  } catch (error) {
    console.error("Error creating custom template:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create custom template",
    });
  }
};

export const GetUserTemplates = async (req, res) => {
  try {
    const userId = req.user?.id;
    const query = userId ? { $or: [{ userId }, { userId: null }] } : {};

    const templates = await Template.find(query).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Templates fetched successfully",
      data: templates,
    });
  } catch (error) {
    console.error("Error fetching templates:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch templates",
    });
  }
};

export const DeleteCustomTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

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
    console.error("Error deleting template:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to delete template",
    });
  }
};
