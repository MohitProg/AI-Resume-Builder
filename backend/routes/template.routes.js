import express from "express";
import {
  CreateCustomTemplate,
  GetUserTemplates,
  DeleteCustomTemplate,
} from "../controller/template.controller.js";
import {
  AuthenticateUser,
  OptionalAuthenticateUser,
} from "../middleware/authmiddleware.js";

const router = express.Router();

router.get("/all", OptionalAuthenticateUser, GetUserTemplates);
router.post("/create", AuthenticateUser, CreateCustomTemplate);
router.delete("/:id", AuthenticateUser, DeleteCustomTemplate);

export default router;
