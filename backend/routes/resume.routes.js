import express from "express";
import {
  GenerateResume,
  GetResume,
  UpdateResume,
} from "../controller/resume.controller.js";
import { AuthenticateUser } from "../middleware/Auth.middleware.js";
const router = express.Router();

router.use(AuthenticateUser);
// Example route for resume management

router.post("/create", GenerateResume);
router.get("/:id", GetResume);
router.put("/:id", UpdateResume);

export default router;
