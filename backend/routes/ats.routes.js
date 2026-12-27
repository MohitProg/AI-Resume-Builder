import express from "express";
import multer from "multer";
import { AuthenticateUser } from "../middleware/authmiddleware.js";
import {
  AnalyzeAtsResume,
  ListAtsReports,
  GetAtsReport,
  DeleteAtsReport,
  ReanalyzeAtsReport,
  CompareAtsReports,
} from "../controller/ats.controller.js";
import { MAX_RESUME_FILE_BYTES } from "../services/ats/extractResumeFile.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_RESUME_FILE_BYTES,
    files: 1,
    fields: 5,
  },
});

router.use(AuthenticateUser);

const handleResumeUpload = (req, res, next) => {
  upload.single("resume")(req, res, (error) => {
    if (!error) return next();

    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        const message = "File is too large. Maximum size is 5 MB.";
        return res.status(413).json({
          success: false,
          message,
          fieldErrors: { resume: message },
        });
      }
      if (error.code === "LIMIT_FILE_COUNT") {
        const message = "Please upload only one resume file at a time.";
        return res.status(400).json({
          success: false,
          message,
          fieldErrors: { resume: message },
        });
      }
      const message =
        error.code === "LIMIT_UNEXPECTED_FILE"
          ? "Attach the resume in the 'resume' file field."
          : "Invalid upload. Please attach a PDF or DOCX file.";
      return res.status(400).json({
        success: false,
        message,
        fieldErrors: { resume: message },
      });
    }

    return res.status(400).json({
      success: false,
      message: "Invalid upload. Please attach a PDF or DOCX file.",
      fieldErrors: { resume: "Invalid upload. Please attach a PDF or DOCX file." },
    });
  });
};

router.post("/analyze", handleResumeUpload, AnalyzeAtsResume);
router.get("/reports", ListAtsReports);
router.get("/compare", CompareAtsReports);
router.get("/reports/:id", GetAtsReport);
router.post("/reports/:id/reanalyze", ReanalyzeAtsReport);
router.delete("/reports/:id", DeleteAtsReport);

export default router;
