import axios from "axios";
import { SERVER_BASE_URL } from "./config";

const createApi = axios.create({
  baseURL: `${SERVER_BASE_URL}/api/auth`,
  withCredentials: true,
});

export interface SignupData {
  name: string;
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export const LoginData = async (data: LoginData) => {
  const response = await createApi.post("/login", data);
  return response?.data;
};

export const SignupData = async (data: SignupData) => {
  const response = await createApi.post("/signup", data);
  return response?.data;
};

export const LogoutData = async () => {
  const response = await createApi.get("/logout");
  return response?.data;
};

export const ValidateAccount = async () => {
  const response = await createApi.get("/validate-account");
  return response?.data;
};
