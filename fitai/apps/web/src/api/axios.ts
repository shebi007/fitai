import axios, { AxiosError } from "axios";
import { parseApiError } from "../utils/apiError";
import { showErrorNotification } from "../utils/notify";

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

/**
 * API base URL.
 * - Production: set `VITE_API_URL` at build time.
 * - Development: if unset, call the backend directly on :5001 (matches FitAI default; avoids relying on Vite proxy, which often 404s if config/cwd is wrong).
 */
function resolveApiBaseURL(): string | undefined {
  const fromEnv =
    typeof import.meta.env.VITE_API_URL === "string"
      ? import.meta.env.VITE_API_URL.trim()
      : "";
  if (fromEnv) {
    return fromEnv;
  }
  if (import.meta.env.DEV) {
    return "http://localhost:5001";
  }
  return undefined;
}

const api = axios.create({
  baseURL: resolveApiBaseURL(),
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("fitai_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("fitai_auth");
      localStorage.removeItem("fitai_token");
      window.location.href = "/login";
      return Promise.reject(error);
    }

    const parsed = parseApiError(error);
    const details = parsed.validationItems.length
      ? `${parsed.description}\n${parsed.validationItems.join("\n")}`
      : parsed.description;
    showErrorNotification(parsed.title, details);

    return Promise.reject(error);
  }
);

export default api;
