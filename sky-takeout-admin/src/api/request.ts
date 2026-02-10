import axios, { type AxiosRequestConfig } from "axios";
import { ElMessage } from "element-plus";

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

const client = axios.create({
  baseURL: "/api",
  timeout: 5000
});

const getStoredToken = () => {
  const raw = localStorage.getItem("sky-admin-auth");
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { token?: string };
    return parsed.token || null;
  } catch {
    return null;
  }
};

const clearStoredAuth = () => {
  localStorage.removeItem("sky-admin-auth");
};

const redirectToLogin = () => {
  if (window.location.pathname === "/login") {
    return;
  }
  const redirect = encodeURIComponent(window.location.pathname + window.location.search);
  window.location.href = `/login?redirect=${redirect}`;
};

const handleUnauthorized = (message?: string) => {
  clearStoredAuth();
  ElMessage.error(message || "登录已过期，请重新登录");
  redirectToLogin();
};

const getErrorMessage = (error: unknown) => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string } | undefined;
    if (data?.message) {
      return data.message;
    }
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "请求失败";
};

client.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers = {
      ...config.headers,
      Authorization: `Bearer ${token}`
    };
  }
  return config;
});

client.interceptors.response.use(
  (response) => {
    const payload = response.data as ApiResponse<unknown>;
    if (payload && typeof payload.code === "number") {
      if (payload.code === 401) {
        handleUnauthorized(payload.message);
        return Promise.reject(new Error(payload.message || "登录已过期"));
      }
      if (payload.code !== 200) {
        return Promise.reject(new Error(payload.message || "请求失败"));
      }
      return payload.data;
    }
    return response.data;
  },
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const data = error.response.data as { message?: string } | undefined;
      handleUnauthorized(data?.message);
      return Promise.reject(new Error(data?.message || "登录已过期"));
    }
    return Promise.reject(new Error(getErrorMessage(error)));
  }
);

export const get = <T>(url: string, config?: AxiosRequestConfig) =>
  client.get<unknown, T>(url, config);

export const post = <T>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig
) => client.post<unknown, T>(url, data, config);

export const put = <T>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig
) => client.put<unknown, T>(url, data, config);

export const del = <T>(url: string, config?: AxiosRequestConfig) =>
  client.delete<unknown, T>(url, config);
