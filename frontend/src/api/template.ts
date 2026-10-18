import axios from "axios";
import { SERVER_BASE_URL } from "./config";
import type { ResumeTemplate } from "@/Customecomponents/templates/templateData";

const createApi = axios.create({
  baseURL: `${SERVER_BASE_URL}/api/template`,
  withCredentials: true,
});

export const GetDbTemplates = async () => {
  const response = await createApi.get("/all");
  return response?.data;
};

export const CreateCustomTemplateApi = async (data: Partial<ResumeTemplate>) => {
  const response = await createApi.post("/create", data);
  return response?.data;
};

export const DeleteCustomTemplateApi = async (id: string) => {
  const response = await createApi.delete(`/${id}`);
  return response?.data;
};
