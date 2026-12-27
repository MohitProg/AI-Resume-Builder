import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";
import { loginSchema, signupSchema } from "../validators/auth.validator.js";
import { validationErrorResponse } from "../validators/validation.js";

const prisma = new PrismaClient();

const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

const getClearCookieOptions = () => {
  const { maxAge: _maxAge, ...options } = getCookieOptions();
  return options;
};

const createToken = (user) => {
  if (!process.env.JWT_SECRET) {
    const error = new Error("JWT secret is not configured");
    error.statusCode = 500;
    throw error;
  }

  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    },
  );
};

export const LoginUser = async (req, res) => {
  try {
    const parsed = loginSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return validationErrorResponse(res, parsed.error);
    }

    const { email, password } = parsed.data;

    const user = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = createToken(user);
    res.cookie("token", token, getCookieOptions());

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name || "",
      },
    });
  } catch (error) {
    console.error("Error logging in user:", error.message);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode === 500 ? "Internal server error" : error.message,
    });
  }
};

export const SignUpUser = async (req, res) => {
  try {
    const parsed = signupSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return validationErrorResponse(res, parsed.error);
    }

    const { email, password, name } = parsed.data;

    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
        fieldErrors: { email: "An account with this email already exists" },
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
      },
    });

    const token = createToken(user);
    res.cookie("token", token, getCookieOptions());

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name || name,
      },
    });
  } catch (error) {
    if (error?.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
        fieldErrors: { email: "An account with this email already exists" },
      });
    }

    console.error("Error registering user:", error.message);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode === 500 ? "Internal server error" : error.message,
    });
  }
};

export const AccountValidator = async (req, res) => {
  try {
    const email = req.user.email;

    const user = await prisma.user.findUnique({
      where: {
        email: email,
      },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Account is no longer available. Please log in again.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User is authenticated",
      user: {
        id: user.id,
        email: user.email,
        name: user.name || "",
      },
    });
  } catch (error) {
    console.error("Error validating account:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const LogoutUser = async (req, res) => {
  try {
    res.clearCookie("token", getClearCookieOptions());
    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    console.error("Error logging out user:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
