import express from "express";
import multer from "multer";
import {
  DeleteResume,
  GenerateResume,
  GetResumeById,
  GetResumeHistory,
  UpdateResume,
  ParseResumeText,
  ExtractResumeFileText,
} from "../controller/resume.controller.js";
import { AuthenticateUser } from "../middleware/authmiddleware.js";
import { MAX_RESUME_FILE_BYTES } from "../services/ats/extractResumeFile.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_RESUME_FILE_BYTES,
    files: 1,
    fields: 2,
  },
});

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
      const message = "Invalid upload. Please attach a PDF or DOCX file.";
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

router.use(AuthenticateUser);

router.post("/parse-text", ParseResumeText);
router.post("/extract-file", handleResumeUpload, ExtractResumeFileText);

router.get("/resume_history", GetResumeHistory);
router.get("/:id", GetResumeById);
router.post("/create", GenerateResume);
router.put("/:id", UpdateResume);
router.delete("/:id", DeleteResume);

export default router;
