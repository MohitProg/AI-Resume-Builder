import dotenv from "dotenv";
dotenv.config();
import express from "express";
import userRoutes from "./routes/user.routes.js";
import resumeRoutes from "./routes/resume.routes.js";
import templateRoutes from "./routes/template.routes.js";
import aiModelRoutes from "./routes/aiModel.routes.js";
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
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", userRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/api/template", templateRoutes);
app.use("/api/ai", aiModelRoutes);

app.get("/", (req, res) => {
  res.send("Hello, World!");
});



app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
