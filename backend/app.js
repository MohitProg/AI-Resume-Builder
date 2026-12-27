import dotenv from "dotenv";
dotenv.config();
import express from "express";
import userRoutes from "./routes/user.routes.js";
import resumeRoutes from "./routes/resume.routes.js";
import templateRoutes from "./routes/template.routes.js";
import aiModelRoutes from "./routes/aiModel.routes.js";
import atsRoutes from "./routes/ats.routes.js";
import { initTemplateSeederAndCron } from "./utils/seedTemplates.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import mongoose from "mongoose";

if (process.env.DATABASE_URL) {
  mongoose
    .connect(process.env.DATABASE_URL)
    .then(() => {
      console.log("Mongoose connected to database");
      initTemplateSeederAndCron();
    })
    .catch((err) => console.error("Mongoose connection error:", err.message));
}

const corsOptions = {
  origin: [
    "http://localhost:5173",
    "https://ai-resume-builder-git-main-mohitprogs-projects.vercel.app",
    "https://ai-resume-builder-omega-ochre.vercel.app",
  ],
  credentials: true,
};

const app = express();
const port = process.env.PORT || 4000;
app.use(cookieParser());
app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.use("/api/auth", userRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/api/template", templateRoutes);
app.use("/api/ai", aiModelRoutes);
app.use("/api/ats", atsRoutes);

app.get("/", (req, res) => {
  res.send("Hello, World!");
});

// Return JSON (instead of Express's default HTML page) for malformed request
// bodies and other unexpected middleware/route errors.
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  const rawStatus = Number(error?.status || error?.statusCode || 500);
  const status = rawStatus >= 400 && rawStatus < 600 ? rawStatus : 500;

  if (
    error?.type === "entity.parse.failed" ||
    (error instanceof SyntaxError && status === 400)
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON in request body.",
    });
  }

  if (error?.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      message: "Request body is too large.",
    });
  }

  console.error("Unhandled request error:", error?.message || error);
  return res.status(status).json({
    success: false,
    message: status >= 500 ? "Internal server error" : "Invalid request.",
  });
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
