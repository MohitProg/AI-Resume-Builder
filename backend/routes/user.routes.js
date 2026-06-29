import express from "express";
import {
  LoginUser,
  SignUpUser,
  LogoutUser,
  AccountValidator,
} from "../controller/user.controller.js";
import { AuthenticateUser } from "../middleware/Auth.middleware.js";
const router = express.Router();

// Example route for user registration

// router.use(AuthenticateUser);

router.post("/signup", SignUpUser);
// Example route for user login
router.post("/login", LoginUser);
router.get("/logout", AuthenticateUser, LogoutUser);
router.get("/validate-account", AuthenticateUser, AccountValidator);

export default router;
