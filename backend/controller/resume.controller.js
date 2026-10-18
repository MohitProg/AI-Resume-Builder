
import { GeminiClient } from "../utils/AI.Model/Gemini.js";
import prisma from "../lib/prisma.js";
import { deletePdf, updatePdf, uploadPdf } from "../helper/CloudinaryPdf.js";
import { extractPublicId, generateResumePDF } from "../helper/helper.js";
import UserAiModel from "../models/userAiModel.model.js";

const MODEL_NAMES_MAP = {
  "gemini-2.5-flash": "Gemini 2.5 Flash",
  "gemini-2.0-flash": "Gemini 2.0 Flash",
  "gemini-1.5-flash": "Gemini 1.5 Flash",
  "gemini-1.5-pro": "Gemini 1.5 Pro",
};

export const GetResumeHistory = async (req, res) => {
  try {
    const userId = req?.user?.id;

    // console.log("Fetching resume history for userId:", userId, typeof userId);
    if (!userId) {
      return res.status(404).json({
        success: false,
        message: "Please Provide UserId To Fetch Resume ",
      });
    }

    const userResume = await prisma.resume.findMany({
      where: {
        userId: userId,
      },

      orderBy: {
        createdAt: "desc"
      }
    });

    return res.status(200).send({
      success: true,
      message: "Resume History Fetched",
      data: userResume,
    });
  } catch (error) {
    // console.error("Error creating resume:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

export const GenerateResume = async (req, res) => {
  try {
    const userId = req.user.id;
    const { personal, education, experience, skills, projects, customprompt, template, model } =
      req.body;

    const title = `${personal.fullName || "resume"}-resume`;

    // Determine chosen model: explicitly provided or user's saved DB preference
    let chosenModel = model;
    if (!chosenModel && userId) {
      const userPref = await UserAiModel.findOne({ userId });
      if (userPref?.modelId) chosenModel = userPref.modelId;
    }
    if (!chosenModel) chosenModel = "gemini-2.5-flash";

    const chosenTemplate = template || "modern-amber";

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

    const newResume = await prisma.resume.create({
      data: {
        userId,
        content: JSON.stringify(JsonResume),
        title: title,
        prompt: customprompt || `Generated using ${aiModelDetails.modelName}`,
      },
    });

    const pdfBuffer = await generateResumePDF({
      personal,
      skills,
      experience,
      education,
      projects,
      customprompt,
      template: chosenTemplate,
      model: chosenModel,
    }, chosenModel);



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


    res.contentType("application/json");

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
    return res
      .status(500)
      .json({ success: false, message: error.message });
  }
};




export const GetResumeById = async (req, res) => {
  try {
    const resumeId = req.params.id;
    const userId = req.user.id;

    // console.log("Fetching resume with ID:", typeof resumeId, resumeId);

    const resume = await prisma.resume.findUnique({
      where: { id: resumeId },
    });

    // console.log("Fetched resume:", resume);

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

    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};


export const UpdateResume = async (req, res) => {
  try {
    const userId = req.user.id;
    const resumeId = req.params.id;
    const { personal, education, experience, skills, projects, customprompt, template, model } =
      req.body;

    const title = `${personal.fullName || "resume"}-resume`;

    let chosenModel = model;
    if (!chosenModel && userId) {
      const userPref = await UserAiModel.findOne({ userId });
      if (userPref?.modelId) chosenModel = userPref.modelId;
    }
    if (!chosenModel) chosenModel = "gemini-2.5-flash";

    const chosenTemplate = template || "modern-amber";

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

    const newResume = await prisma.resume.update({
      where: { id: resumeId },
      data: {
        userId,
        content: JSON.stringify(JsonResume),
        title: title,
        prompt: customprompt || `Generated using ${aiModelDetails.modelName}`,
      },
    });

    const pdfBuffer = await generateResumePDF({
      personal,
      skills,
      experience,
      education,
      projects,
      customprompt,
      template: chosenTemplate,
      model: chosenModel,
    }, chosenModel);

    let uploadedPdf = null;
    if (newResume.resumePdf) {
      const publicId = extractPublicId(newResume?.resumePdf);
      console.log("publicIddatacheck", publicId);
      uploadedPdf = await updatePdf(pdfBuffer, publicId);
    } else {
      uploadedPdf = await uploadPdf(pdfBuffer);
    }

    await prisma.resume.update({
      where: {
        id: newResume?.id,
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
        resumeId: newResume?.id,
        resumePdfUrl: uploadedPdf?.secure_url,
      },
    });

  } catch (error) {
    console.error("Error updating resume:", error);
    return res
      .status(500)
      .json({ success: false, message: error.message });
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

    const publicId = extractPublicId(resume.resumePdf);
    await deletePdf(publicId);

    await prisma.resume.delete({
      where: { id: resumeId },
    });
    return res
      .status(200)
      .json({ success: true, message: "Resume deleted successfully" });
  } catch (error) {
    console.error("Error deleting resume:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

export const ParseResumeText = async (req, res) => {
  try {
    const resumeText = req.body.resumeText || req.body.text;
    if (!resumeText || !resumeText.trim()) {
      return res.status(400).json({ success: false, message: "Resume text is required" });
    }

    const parsePrompt = `
You are an expert ATS resume parser. Extract the following candidate resume text into a strictly valid JSON object matching the exact structure below.

IMPORTANT RULES:
1. Return ONLY valid raw JSON with NO markdown code blocks, NO backticks (\`\`\`json), and NO extra explanations.
2. If any field or category is not found in the text, use sensible empty defaults ("" or empty array []).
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
    const cleanJson = rawResponse.replace(/```json/gi, "").replace(/```/g, "").trim();
    const parsedData = JSON.parse(cleanJson);

    return res.status(200).json({
      success: true,
      message: "Resume parsed successfully",
      data: parsedData,
    });
  } catch (error) {
    console.error("Error parsing resume text with AI:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to parse resume text with AI: " + error.message,
    });
  }
};

