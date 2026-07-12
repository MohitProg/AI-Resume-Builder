import dotenv from "dotenv";
dotenv.config();
import express from "express";
import userRoutes from "./routes/user.routes.js";
import resumeRoutes from "./routes/resume.routes.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import { GeminiClient } from "./utils/AI.Model/Gemini.js";

const corsOptions = {
  origin: ["http://localhost:5173", "https://ai-resume-builder-git-main-mohitprogs-projects.vercel.app","https://ai-resume-builder-omega-ochre.vercel.app"],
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

app.get("/", (req, res) => {
  res.send("Hello, World!");
});



app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
