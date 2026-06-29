import dotenv from "dotenv";
dotenv.config();
import express from "express";
import userRoutes from "./routes/user.routes.js";
import resumeRoutes from "./routes/resume.routes.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import { GeminiClient } from "./utils/AI.Model/Gemini.js";

const corsOptions = {
  origin: "http://localhost:5173",
  credentials: true,
};

const app = express();
const port = 3000;

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api/auth", userRoutes);
app.use("/api/resume", resumeRoutes);

app.get("/", (req, res) => {
  res.send("Hello, World!");
});

// GeminiClient("give me image of a cat")
//   .then((response) => {
//     console.log("Gemini Response:", response);
//   })
//   .catch((error) => {
//     console.error("Error:", error);
//   });

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
