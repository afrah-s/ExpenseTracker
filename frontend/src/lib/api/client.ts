import axios from "axios";
import { env } from "../env";
import { tokenStore } from "../../auth/tokenStore";
import { refreshClient } from "./refreshClient";

export const client = axios.create({
  baseURL: env.VITE_API_BASE_URL,
  withCredentials: true,
  timeout: 10_000,
});

client.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let refreshQueue: Array<{ resolve: Function; reject: Function }> = [];

client.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const url = original?.url || "";
    const isAuthEndpoint = url.includes("/auth/login") || url.includes("/auth/refresh") || url.includes("/auth/signup");
    if (
      error.response?.status === 401 &&
      !isAuthEndpoint &&
      !original._retry
    ) {
      original._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          refreshQueue.push({ resolve, reject });
        }).then((token) => {
          original.headers.Authorization = `Bearer ${token}`;
          return client(original);
        });
      }

      isRefreshing = true;

      try {
        const { data } = await refreshClient.post("/auth/refresh");
        const newAccessToken = data.data.accessToken;
        
        tokenStore.set(newAccessToken);
        
        refreshQueue.forEach((p) => p.resolve(newAccessToken));
        refreshQueue = [];
        
        original.headers.Authorization = `Bearer ${newAccessToken}`;
        return client(original);
      } catch (err) {
        refreshQueue.forEach((p) => p.reject(err));
        refreshQueue = [];
        tokenStore.clear();
        
        // Redirect to login if not already there
        if (window.location.pathname !== "/login") {
            window.location.href = "/login";
        }
        
        return Promise.reject(error);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  }
);
