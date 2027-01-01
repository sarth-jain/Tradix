import axios from "axios";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3002";

const apiClient = axios.create({
  timeout: 15000,
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("tradixToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("tradixToken");
      localStorage.removeItem("tradixUser");
      window.dispatchEvent(new Event("tradix:unauthorized"));
    }
    return Promise.reject(error);
  }
);

export default apiClient;
