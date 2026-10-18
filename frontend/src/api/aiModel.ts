import axios from "axios";
import { SERVER_BASE_URL } from "./config";

export interface UserAiModelPreference {
  _id?: string;
  userId?: string;
  modelId: string;
  modelName: string;
  provider: string;
  speed: string;
  isFree: boolean;
  description?: string;
  intendedUse?: string;
}

export const GetUserAiModelPreferenceApi = async (): Promise<{
  success: boolean;
  data: UserAiModelPreference;
}> => {
  const token = localStorage.getItem("token");
  const res = await axios.get(`${SERVER_BASE_URL}/api/ai/user-model`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    withCredentials: true,
  });
  return res.data;
};

export const SaveUserAiModelPreferenceApi = async (
  payload: Partial<UserAiModelPreference>
): Promise<{ success: boolean; data: UserAiModelPreference }> => {
  const token = localStorage.getItem("token");
  const res = await axios.post(`${SERVER_BASE_URL}/api/ai/user-model`, payload, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    withCredentials: true,
  });
  return res.data;
};

export const GetAvailableAiModelsApi = async () => {
  const res = await axios.get(`${SERVER_BASE_URL}/api/ai/available-models`, {
    withCredentials: true,
  });
  return res.data;
};
