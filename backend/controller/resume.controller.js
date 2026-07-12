
import { GeminiClient } from "../utils/AI.Model/Gemini.js";
import prisma from "../lib/prisma.js";
import { deletePdf, updatePdf, uploadPdf } from "../helper/CloudinaryPdf.js";
import { extractPublicId, generateResumePDF } from "../helper/helper.js";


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
    const { personal, education, experience, skills, projects, customprompt } =
      req.body;

    const title = `${personal.fullName || "resume"}-resume`;

    const JsonResume = {
      personal,
      education,
      experience,
      skills,
      projects,
    };







    const newResume = await prisma.resume.create({
      data: { userId, content: JSON.stringify(JsonResume), title: title, prompt: customprompt },
    });

    const pdfBuffer = await generateResumePDF({
      personal,
      skills,
      experience,
      education,
      projects,
      customprompt,
    });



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
    const { personal, education, experience, skills, projects, customprompt } =
      req.body;

    const title = `${personal.fullName || "resume"}-resume`;

    const JsonResume = {
      personal,
      education,
      experience,
      skills,
      projects,
    };

    const newResume = await prisma.resume.update({
      where: { id: resumeId },
      data: { userId, content: JSON.stringify(JsonResume), title: title },
    });



    const pdfBuffer = await generateResumePDF({
      personal,
      skills,
      experience,
      education,
      projects,
      customprompt,
    });




    let uploadedPdf = null;
    if (newResume.resumePdf) {

      const publicId = extractPublicId(newResume?.resumePdf);
      console.log("publicIddatacheck", publicId)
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

    const publicId = extractPublicId(resume.resumePdf)


    await deletePdf(publicId)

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
