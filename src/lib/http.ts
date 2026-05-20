import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';

const ACCESS = 'asistencia_access';
const REFRESH = 'asistencia_refresh';

export function getTokens() {
  return {
    access: sessionStorage.getItem(ACCESS),
    refresh: sessionStorage.getItem(REFRESH),
  };
}

export function setTokens(access: string, refresh: string) {
  sessionStorage.setItem(ACCESS, access);
  sessionStorage.setItem(REFRESH, refresh);
}

export function clearTokens() {
  sessionStorage.removeItem(ACCESS);
  sessionStorage.removeItem(REFRESH);
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000',
});

api.interceptors.request.use((config) => {
  const { access } = getTokens();
  if (access) {
    config.headers.Authorization = `Bearer ${access}`;
  }
  return config;
});

let refreshing: Promise<string | null> | null = null;

async function refreshAccess(): Promise<string | null> {
  const { refresh } = getTokens();
  if (!refresh) return null;
  const res = await axios.post<{ accessToken: string; refreshToken: string }>(
    `${import.meta.env.VITE_API_URL ?? 'http://localhost:3000'}/auth/refresh`,
    { refreshToken: refresh },
  );
  setTokens(res.data.accessToken, res.data.refreshToken);
  return res.data.accessToken;
}

api.interceptors.response.use(
  (r) => r,
  async (error: AxiosError) => {
    const status = error.response?.status;
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    if (status === 401 && original && !original._retry) {
      original._retry = true;
      try {
        refreshing ??= refreshAccess();
        const newAccess = await refreshing;
        refreshing = null;
        if (newAccess) {
          original.headers.Authorization = `Bearer ${newAccess}`;
          return api(original);
        }
      } catch {
        refreshing = null;
        clearTokens();
      }
    }
    return Promise.reject(error);
  },
);

export const n8nAgent = axios.create({
  baseURL: import.meta.env.VITE_N8N_BASE_URL ?? '',
  timeout: 30000,
});
