import express from "express";
import {
  CreateResume,
  GetResume,
  UpdateResume,
} from "../controller/resume.controller.js";
import { AuthenticateUser } from "../middleware/Auth.middleware.js";
const router = express.Router();

router.use(AuthenticateUser);
// Example route for resume management

router.post("/create", CreateResume);
router.get("/:id", GetResume);
router.put("/:id", UpdateResume);

export default router;
