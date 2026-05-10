import axios from "axios";

export function createApiClient({ baseURL, getToken }) {
  const api = axios.create({ baseURL, withCredentials: true });

  api.interceptors.request.use((config) => {
    const token = getToken?.();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  return api;
}

