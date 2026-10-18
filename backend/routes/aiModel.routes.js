import express from "express";
import {
  SaveUserAiModelPreference,
  GetUserAiModelPreference,
  GetAvailableAiModels,
} from "../controller/aiModel.controller.js";
import {
  AuthenticateUser,
  OptionalAuthenticateUser,
} from "../middleware/authmiddleware.js";

const router = express.Router();

router.get("/available-models", GetAvailableAiModels);
router.get("/user-model", OptionalAuthenticateUser, GetUserAiModelPreference);
router.post("/user-model", AuthenticateUser, SaveUserAiModelPreference);

export default router;
