import { API_BASE_URL } from "@/constants";
import axios from "axios";

export class ApiError extends Error {
  status?: number;
  errors?: unknown;

  constructor(message: string, status?: number, errors?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api/v1`,
  timeout: 10000,
  withCredentials: true,
});

apiClient.interceptors.response.use(
  (response) => response.data?.data ?? response.data,
  (error) => {
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }

    const payload = error.response?.data as { message?: string; errors?: unknown } | undefined;
    const message = payload?.message || error.message || "Something went wrong. Please try again.";

    return Promise.reject(new ApiError(message, error.response?.status, payload?.errors));
  },
);
