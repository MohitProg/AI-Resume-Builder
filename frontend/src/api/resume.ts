import type { ResumeData } from "@/types/interface";
import axios from "axios";

const createApi = axios.create({
  baseURL: "https://ai-resume-builder-1-w7zl.onrender.com/api/resume",
  withCredentials: true,
});

export const GenerateResume = async (data: ResumeData) => {
  const response = await createApi.post("/create", data, {
    responseType: "arraybuffer",
  });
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
}



export const UpdateResume = async ( data: ResumeData) => {
  const response = await createApi.put(`/${data?.id}`, data, {
    responseType: "arraybuffer",
  });
  return response?.data;
}