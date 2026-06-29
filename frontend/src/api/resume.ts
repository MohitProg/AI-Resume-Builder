import type { ResumeData } from "@/types/interface";
import axios from "axios";

const createApi = axios.create({
  baseURL: "http://localhost:3000/api/resume",
  withCredentials: true,
});


export const GenerateResume = async (data: ResumeData) => {
  const response = await createApi.post("/create", data,{responseType: "arraybuffer"});
  return response?.data;
};
