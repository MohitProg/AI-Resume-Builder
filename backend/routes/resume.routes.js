import express from "express";
import {
  DeleteResume,
  GenerateResume,
  GetResumeById,
  GetResumeHistory,
  UpdateResume,
} from "../controller/resume.controller.js";
import { AuthenticateUser } from "../middleware/Auth.middleware.js";
const router = express.Router();

router.use(AuthenticateUser);
// Example route for resume management

router.get("/resume_history", GetResumeHistory);
router.get("/:id", GetResumeById);
router.post("/create", GenerateResume);
router.put("/:id", UpdateResume);
router.delete("/:id", DeleteResume);

export default router;
