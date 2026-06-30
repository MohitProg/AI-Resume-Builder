import puppeteer from "puppeteer";
import { GeminiClient } from "../utils/AI.Model/Gemini.js";
import prisma from "../lib/prisma.js";
export const generateResumePDF = async (userDetails) => {
  // console.log("User Details for Resume Generation:", userDetails);
  // Step 1: Get resume content from Gemini as HTML
  const resumeHTML = await GeminiClient(`
You are an expert resume designer and professional career coach with 10+ years of experience.
Your task is to create a STUNNING, ATS-friendly, one-page professional resume in HTML format.

USER DETAILS:
=============
Personal Information: ${JSON.stringify(userDetails.personal)}
Skills: ${JSON.stringify(userDetails.skills)}
Experience: ${JSON.stringify(userDetails.experience)}
Education: ${JSON.stringify(userDetails.education)}
Projects: ${JSON.stringify(userDetails.projects)}

DESIGN REQUIREMENTS:
====================
- Modern, clean, professional design
- Use a elegant color scheme (dark navy #1a2332 for headers, white background)
- Use Google Fonts: 'Inter' for body, 'Playfair Display' for name heading
- Clear visual hierarchy with proper spacing
- Left sidebar for skills/contact, right main area for experience/education
- Subtle dividers between sections
- Professional icons using unicode symbols (✉ ☎ ⚲ etc.)
- Box shadow and border radius for section cards

STRICT LAYOUT RULES:
====================
- EXACTLY one page (A4 size: 210mm × 297mm)
- All content must fit within page — NO overflow
- Font size: name 28px, section headers 14px, body text 11px
- Margins: 15mm on all sides
- Use CSS Grid or Flexbox for layout

HTML REQUIREMENTS:
==================
- Return ONLY raw HTML — no markdown, no backticks, no explanations
- All CSS must be inline or inside a <style> tag in <head>
- Include this exact meta tag: <meta charset="UTF-8">
- Import Google Fonts via <link> tag
- Page must be print-ready with @media print CSS
- Add @page { size: A4; margin: 0; } in CSS

SECTIONS TO INCLUDE (in this order):
=====================================
1. Header — Full name (large), job title, contact info in one line
2. Professional Summary — 2-3 powerful sentences about the candidate
3. Work Experience — Company, role, dates, 3 bullet points per job (use action verbs)
4. Education — Degree, institution, year, GPA if available
5. Skills — Grouped by category (Frontend, Backend, Tools etc.)
6. Projects — Project name, tech stack used, one line description
7. (Only if data available) Certifications / Achievements

CONTENT RULES:
==============
- Start every bullet point with strong action verbs (Led, Built, Optimized, Increased etc.)
- Quantify achievements wherever possible (e.g., "Improved performance by 40%")
- Keep language concise, powerful, and professional
- Fill in reasonable professional details if any section is empty
- Do NOT include photo placeholder

CRITICAL:
=========
- Return ONLY the HTML code starting with <!DOCTYPE html>
- Do NOT wrap in markdown code blocks
- Do NOT add any text before or after the HTML
- The HTML must render perfectly in a browser and print as exactly one A4 page
${userDetails?.customprompt}
`);

  // console.log("Generated Resume HTML:", resumeHTML);

  // Step 2: Convert HTML to PDF using Puppeteer
  const browser = await puppeteer.launch();
  const page = await browser.newPage();

  await page.setContent(resumeHTML);

  const pdfBuffer = await page.pdf({
    format: "A4",
    printBackground: true,
    margin: { top: "20px", bottom: "20px", left: "20px", right: "20px" },
  });

  await browser.close();

  return pdfBuffer;
};

export const GetResumeHistory = async (req, res) => {
  try {
    const userId = req.user.id;

    if (!userId) {
      return res.status(404).json({
        success: false,
        message: "Please Provide UserId To Fetch Resume ",
      });
    }

    const userResume = await prisma.resume.findMany({
      where: {
        userId: Number(userId),
      },
    });

    return res.status(200).send({
      success: true,
      message: "Resume History Fetched",
      data: userResume,
    });
  } catch (error) {
    console.error("Error creating resume:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

export const GenerateResume = async (req, res) => {
  try {
    const userId = req.user.id;
    const { personal, education, experience, skills, projects, customprompt } =
      req.body;

    const JsonResume = {
      personal,
      education,
      experience,
      skills,
      projects,
    };

    const newResume = await prisma.resume.create({
      data: { userId, content: JSON.stringify(JsonResume) },
    });

    const pdfBuffer = await generateResumePDF({
      personal,
      skills,
      experience,
      education,
      projects,
      customprompt,
    });

    await prisma.resume.update({
      where: {
        id: newResume?.id,
      },
      data: {
        resumePdfBuffer: pdfBuffer,
      },
    });
    // Send PDF as download
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${personal.fullName || "resume"}-resume.pdf"`,
    );
    res.send(pdfBuffer);
  } catch (error) {
    console.error("Error creating resume:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

export const GetResume = async (req, res) => {
  try {
    // Logic for getting a resume
  } catch (error) {
    console.error("Error getting resume:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

export const UpdateResume = async (req, res) => {
  try {
    // Logic for updating a resume
  } catch (error) {
    console.error("Error updating resume:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};
