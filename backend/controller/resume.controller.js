import { GeminiClient } from "../utils/AI.Model/Gemini.js";
import prisma from "../lib/prisma.js";
import { deletePdf, updatePdf, uploadPdf } from "../helper/CloudinaryPdf.js";
import { extractPublicId, generateResumePDF } from "../helper/helper.js";
import UserAiModel from "../models/userAiModel.model.js";
import {
  parseResumeTextSchema,
  resumePayloadSchema,
} from "../validators/resume.validator.js";
import { validationErrorResponse } from "../validators/validation.js";
import {
  AtsExtractionError,
  MAX_RESUME_FILE_BYTES,
  validateAndExtractResumeFile,
} from "../services/ats/extractResumeFile.js";

const MODEL_NAMES_MAP = {
  "gemini-2.5-flash": "Gemini 2.5 Flash",
  "gemini-2.0-flash": "Gemini 2.0 Flash",
  "gemini-1.5-flash": "Gemini 1.5 Flash",
  "gemini-1.5-pro": "Gemini 1.5 Pro",
};

const resolveModel = async (requestedModel, userId) => {
  let chosenModel = requestedModel;
  if (!chosenModel && userId) {
    const userPref = await UserAiModel.findOne({ userId });
    if (userPref?.modelId && MODEL_NAMES_MAP[userPref.modelId]) {
      chosenModel = userPref.modelId;
    }
  }
  return chosenModel || "gemini-2.5-flash";
};

const statusForGenerationError = (error) => {
  const message = String(error?.message || "");
  if (
    /gemini|puppeteer|cloudinary|browser|pdf|upload|timeout|high demand/i.test(
      message,
    )
  ) {
    return 502;
  }
  return 500;
};

const generationErrorMessage = (error) => {
  const message = String(error?.message || "");
  if (/high demand|gemini/i.test(message)) {
    return "Resume generation is temporarily unavailable. Please try again in a moment.";
  }
  if (/puppeteer|browser|pdf/i.test(message)) {
    return "Unable to create the PDF right now. Please try again.";
  }
  if (/cloudinary|upload/i.test(message)) {
    return "Unable to store the generated PDF right now. Please try again.";
  }
  return "Unable to generate resume right now. Please try again.";
};

export const GetResumeHistory = async (req, res) => {
  try {
    const userId = req?.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required to fetch resumes",
      });
    }

    const userResume = await prisma.resume.findMany({
      where: {
        userId: userId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      message: "Resume History Fetched",
      data: userResume,
    });
  } catch (error) {
    console.error("Error fetching resume history:", error.message);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

export const GenerateResume = async (req, res) => {
  let newResume = null;

  try {
    const userId = req.user.id;
    const parsed = resumePayloadSchema.safeParse(req.body || {});

    console.log("parsed",parsed,req.body)
    if (!parsed.success) {
      return validationErrorResponse(res, parsed.error);
    }

    const {
      personal,
      education,
      experience,
      skills,
      projects,
      customprompt,
      template,
    } = parsed.data;

    const chosenModel = await resolveModel(parsed.data.model, userId);
    const chosenTemplate = template || "modern-amber";
    const title = `${personal.fullName || "resume"}-resume`;

    const aiModelDetails = {
      modelId: chosenModel,
      modelName: MODEL_NAMES_MAP[chosenModel] || chosenModel,
      provider: "Google AI",
      generatedAt: new Date().toISOString(),
    };

    const JsonResume = {
      personal,
      education,
      experience,
      skills,
      projects,
      template: chosenTemplate,
      model: chosenModel,
      aiModelDetails,
    };

    newResume = await prisma.resume.create({
      data: {
        userId,
        content: JSON.stringify(JsonResume),
        title: title,
        prompt: customprompt || `Generated using ${aiModelDetails.modelName}`,
      },
    });

    const pdfBuffer = await generateResumePDF(
      {
        personal,
        skills,
        experience,
        education,
        projects,
        customprompt,
        template: chosenTemplate,
        model: chosenModel,
      },
      chosenModel,
    );

    const uploadedPdf = await uploadPdf(pdfBuffer);

    await prisma.resume.update({
      where: {
        id: newResume?.id,
      },
      data: {
        resumePdf: uploadedPdf?.secure_url,
        status: "COMPLETED",
      },
    });

    return res.status(200).json({
      success: true,
      message: "Resume Generated Successfully",
      data: {
        resumeId: newResume?.id,
        resumePdfUrl: uploadedPdf?.secure_url,
      },
    });
  } catch (error) {
    console.error("Error creating resume:", error.message);
    if (newResume?.id) {
      await prisma.resume
        .update({
          where: { id: newResume.id },
          data: { status: "INCOMPLETE" },
        })
        .catch(() => {});
    }

    return res.status(statusForGenerationError(error)).json({
      success: false,
      message: generationErrorMessage(error),
    });
  }
};

export const GetResumeById = async (req, res) => {
  try {
    const resumeId = req.params.id;
    const userId = req.user.id;

    const resume = await prisma.resume.findUnique({
      where: { id: resumeId },
    });

    if (!resume) {
      return res
        .status(404)
        .json({ success: false, message: "Resume not found" });
    }

    if (resume.userId !== userId) {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }

    return res
      .status(200)
      .json({ success: true, message: "Resume fetched", data: resume });
  } catch (error) {
    if (error?.code === "P2023") {
      return res
        .status(400)
        .json({ success: false, message: "Invalid resume id" });
    }
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

export const UpdateResume = async (req, res) => {
  try {
    const userId = req.user.id;
    const resumeId = req.params.id;

    const existingResume = await prisma.resume.findUnique({
      where: { id: resumeId },
    });

    if (!existingResume) {
      return res
        .status(404)
        .json({ success: false, message: "Resume not found" });
    }

    if (existingResume.userId !== userId) {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }

    const parsed = resumePayloadSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return validationErrorResponse(res, parsed.error);
    }

    const {
      personal,
      education,
      experience,
      skills,
      projects,
      customprompt,
      template,
    } = parsed.data;

    const chosenModel = await resolveModel(parsed.data.model, userId);
    const chosenTemplate = template || "modern-amber";
    const title = `${personal.fullName || "resume"}-resume`;

    const aiModelDetails = {
      modelId: chosenModel,
      modelName: MODEL_NAMES_MAP[chosenModel] || chosenModel,
      provider: "Google AI",
      generatedAt: new Date().toISOString(),
    };

    const JsonResume = {
      personal,
      education,
      experience,
      skills,
      projects,
      template: chosenTemplate,
      model: chosenModel,
      aiModelDetails,
    };

    const updatedResume = await prisma.resume.update({
      where: { id: resumeId },
      data: {
        content: JSON.stringify(JsonResume),
        title: title,
        prompt: customprompt || `Generated using ${aiModelDetails.modelName}`,
      },
    });

    const pdfBuffer = await generateResumePDF(
      {
        personal,
        skills,
        experience,
        education,
        projects,
        customprompt,
        template: chosenTemplate,
        model: chosenModel,
      },
      chosenModel,
    );

    let uploadedPdf = null;
    if (updatedResume.resumePdf) {
      const publicId = extractPublicId(updatedResume.resumePdf);
      uploadedPdf = publicId
        ? await updatePdf(pdfBuffer, publicId)
        : await uploadPdf(pdfBuffer);
    } else {
      uploadedPdf = await uploadPdf(pdfBuffer);
    }

    await prisma.resume.update({
      where: {
        id: updatedResume?.id,
      },
      data: {
        resumePdf: uploadedPdf ? uploadedPdf.secure_url : "",
        status: "COMPLETED",
      },
    });

    return res.status(200).json({
      success: true,
      message: "Resume Updated Successfully",
      data: {
        resumeId: updatedResume?.id,
        resumePdfUrl: uploadedPdf?.secure_url,
      },
    });
  } catch (error) {
    if (error?.code === "P2023") {
      return res
        .status(400)
        .json({ success: false, message: "Invalid resume id" });
    }

    console.error("Error updating resume:", error.message);
    return res.status(statusForGenerationError(error)).json({
      success: false,
      message: generationErrorMessage(error),
    });
  }
};

export const DeleteResume = async (req, res) => {
  try {
    const resumeId = req.params.id;
    const userId = req.user.id;

    const resume = await prisma.resume.findUnique({
      where: { id: resumeId },
    });

    if (!resume) {
      return res
        .status(404)
        .json({ success: false, message: "Resume not found" });
    }

    if (resume.userId !== userId) {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }

    if (resume.resumePdf) {
      const publicId = extractPublicId(resume.resumePdf);
      if (publicId) {
        try {
          await deletePdf(publicId);
        } catch (cloudError) {
          console.warn(
            "Unable to delete resume PDF from storage; continuing with database deletion:",
            cloudError.message,
          );
        }
      }
    }

    await prisma.resume.delete({
      where: { id: resumeId },
    });

    return res
      .status(200)
      .json({ success: true, message: "Resume deleted successfully" });
  } catch (error) {
    if (error?.code === "P2023") {
      return res
        .status(400)
        .json({ success: false, message: "Invalid resume id" });
    }
    console.error("Error deleting resume:", error.message);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

export const ExtractResumeFileText = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please choose a resume file to import (PDF, DOCX, or TXT).",
        fieldErrors: { resume: "Please choose a resume file to import." },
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

    return res.status(200).json({
      success: true,
      message: "Resume text extracted successfully",
      data: {
        text: extracted.text,
        fileType: extracted.fileType,
        fileName: extracted.fileName,
        pageCount: extracted.pageCount,
      },
    });
  } catch (error) {
    if (error instanceof AtsExtractionError) {
      return res.status(error.statusCode || 422).json({
        success: false,
        message: error.message,
        fieldErrors: { resume: error.message },
      });
    }

    console.error("Error extracting resume file text:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to read this resume file right now. Please try again.",
    });
  }
};

export const ParseResumeText = async (req, res) => {
  try {
    const rawText = req.body?.resumeText ?? req.body?.text;
    const parsedInput = parseResumeTextSchema.safeParse({ resumeText: rawText });
    if (!parsedInput.success) {
      return validationErrorResponse(res, parsedInput.error);
    }

    const resumeText = parsedInput.data.resumeText;

    const parsePrompt = `
You are an expert ATS resume parser. Extract the following candidate resume text into a strictly valid JSON object matching the exact structure below.

IMPORTANT RULES:
1. Return ONLY valid raw JSON with NO markdown code blocks, NO backticks (\`\`\`json), and NO extra explanations.
2. If any field or category is not found in the text, use sensible empty defaults ("" or empty array []). NEVER invent employers, schools, dates, skills, or contact details that are not present in the resume text.
3. Extract accurate email, phone, location, links, education history, work experience with bullet points, skills categorized properly, and projects.

SCHEMA:
{
  "personal": {
    "fullName": "Candidate Full Name",
    "email": "candidate email",
    "phone": "phone number",
    "address": "city, state or location",
    "linkedin": "linkedin URL if found",
    "website": "portfolio or website URL if found",
    "summary": "professional summary paragraph"
  },
  "education": [
    {
      "id": "edu1",
      "school": "University or College Name",
      "degree": "Degree earned",
      "field": "Field of study / Major",
      "startYear": "Start Year",
      "endYear": "End or Graduation Year",
      "grade": "GPA or honors if mentioned"
    }
  ],
  "experience": [
    {
      "id": "exp1",
      "company": "Company Name",
      "role": "Job Title",
      "startDate": "Start Date / Year",
      "endDate": "End Date / Year or Present",
      "current": false,
      "description": "Responsibilities and achievements as bullet points"
    }
  ],
  "skills": {
    "Technical Skills": ["skill1", "skill2"],
    "Tools & Technologies": ["tool1", "tool2"],
    "Soft Skills": ["skill1", "skill2"],
    "Languages": ["English"],
    "Certifications": []
  },
  "projects": [
    {
      "id": "proj1",
      "name": "Project Title",
      "description": "What was built and key achievements",
      "link": "Live or github link if any",
      "tech": "Technologies and languages used"
    }
  ]
}

RESUME TEXT TO PARSE:
${resumeText.slice(0, 15000)}
`;

    const rawResponse = await GeminiClient(parsePrompt, "gemini-2.5-flash");
    const cleanJson = rawResponse
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();
    const parsedData = JSON.parse(cleanJson);

    if (
      !parsedData ||
      typeof parsedData !== "object" ||
      Array.isArray(parsedData) ||
      !parsedData.personal ||
      typeof parsedData.personal !== "object"
    ) {
      return res.status(502).json({
        success: false,
        message: "The AI returned an unexpected response. Please try again.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Resume parsed successfully",
      data: parsedData,
    });
  } catch (error) {
    console.error("Error parsing resume text with AI:", error.message);
    return res.status(502).json({
      success: false,
      message:
        "Unable to parse resume text right now. Please try again or paste the details manually.",
    });
  }
};
