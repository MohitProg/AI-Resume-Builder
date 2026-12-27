import type { ResumeData } from "@/types/interface";
import axios from "axios";
import { SERVER_BASE_URL } from "./config";

const createApi = axios.create({
  baseURL: `${SERVER_BASE_URL}/api/resume`,
  withCredentials: true,
});

export const GenerateResume = async (data: ResumeData) => {
  const response = await createApi.post("/create", data);
  return response?.data;
};

export const GetResumeHistory = async () => {
  const response = await createApi.get("/resume_history");
  return response?.data;
};

export const DeleteResume = async (id: string) => {
  const response = await createApi.delete(`/${id}`);
  return response?.data;
};

export const GetResumeById = async (id: string) => {
  const response = await createApi.get(`/${id}`);
  return response?.data;
};

export const UpdateResume = async (data: ResumeData) => {
  const response = await createApi.put(`/${data?.id}`, data);
  return response?.data;
};

export const ParseResumeText = async (resumeText: string) => {
  const response = await createApi.post("/parse-text", { resumeText });
  return response?.data;
};

export const ExtractResumeTextFromFile = async (file: File) => {
  const formData = new FormData();
  formData.append("resume", file);
  const response = await createApi.post("/extract-file", formData);
  return response?.data as {
    success: boolean;
    message: string;
    data: { text: string; fileType: string; fileName: string; pageCount: number };
  };
};

