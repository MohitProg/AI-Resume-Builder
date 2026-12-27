import axios from "axios";
import { SERVER_BASE_URL } from "./config";
import type {
  AtsComparison,
  AtsReportPayload,
  AtsReportsPayload,
} from "@/types/ats";

const atsApi = axios.create({
  baseURL: `${SERVER_BASE_URL}/api/ats`,
  withCredentials: true,
});

export interface AnalyzeAtsInput {
  file: File;
  jobDescription?: string;
  jobTitle?: string;
}

export const AnalyzeAtsResume = async ({
  file,
  jobDescription = "",
  jobTitle = "",
}: AnalyzeAtsInput): Promise<AtsReportPayload> => {
  const formData = new FormData();
  formData.append("resume", file);
  formData.append("jobDescription", jobDescription);
  formData.append("jobTitle", jobTitle);

  const response = await atsApi.post("/analyze", formData);
  return response.data;
};

export const GetAtsReports = async (
  signal?: AbortSignal,
): Promise<AtsReportsPayload> => {
  const response = await atsApi.get("/reports", { signal });
  return response.data;
};

export const GetAtsReport = async (id: string): Promise<AtsReportPayload> => {
  const response = await atsApi.get(`/reports/${id}`);
  return response.data;
};

export const DeleteAtsReport = async (id: string) => {
  const response = await atsApi.delete(`/reports/${id}`);
  return response.data as { success: boolean; message: string };
};

export const ReanalyzeAtsReport = async (
  id: string,
  input: { jobDescription: string; jobTitle: string },
): Promise<AtsReportPayload> => {
  const response = await atsApi.post(`/reports/${id}/reanalyze`, input);
  return response.data;
};

export const CompareAtsReports = async (
  base: string,
  target: string,
): Promise<{
  success: boolean;
  message: string;
  data: AtsComparison;
}> => {
  const response = await atsApi.get("/compare", { params: { base, target } });
  return response.data;
};

export const getAtsApiError = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string; fieldErrors?: Record<string, string> }
      | undefined;
    if (data?.message) return data.message;
    if (data?.fieldErrors) {
      const first = Object.values(data.fieldErrors)[0];
      if (first) return first;
    }
    if (error.code === "ECONNABORTED") {
      return "The request timed out. Please try again.";
    }
    if (!error.response) {
      return "Unable to reach the server. Check your connection and try again.";
    }
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};

export const getAtsFieldErrors = (error: unknown): Record<string, string> => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { fieldErrors?: Record<string, string> }
      | undefined;
    return data?.fieldErrors || {};
  }
  return {};
};
