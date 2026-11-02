import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:5000"
).replace(/\/+$/, "");

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor: attach bearer token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== "undefined") {
      try {
        const storedAuth = localStorage.getItem("qp_auth");
        if (storedAuth) {
          const parsed = JSON.parse(storedAuth);
          const token = parsed?.state?.token;
          if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
          }
        }
      } catch (err) {
        console.error("Error reading auth token for request:", err);
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle errors & session expiration
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; statusCode?: number }>) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      if (typeof window !== "undefined") {
        // If token expired, clear auth if strictly 401
        if (error.response.status === 401 && error.config?.url?.includes("/api/")) {
          // Do not redirect forcefully if on public pages
        }
      }
    }
    const errorMessage =
      error.response?.data?.message ||
      error.message ||
      "An unexpected server error occurred";
    return Promise.reject(new Error(errorMessage));
  }
);

export default apiClient;
