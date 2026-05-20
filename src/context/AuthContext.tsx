import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Me } from '../types';
import { api, clearTokens, getTokens, setTokens } from '../lib/http';

type Ctx = {
  me: Me | null;
  loading: boolean;
  refreshMe: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  registerStudent: (p: {
    email: string;
    password: string;
    name: string;
    lastname: string;
    idCard: string;
  }) => Promise<void>;
  registerAssistant: (p: {
    email: string;
    password: string;
    name: string;
    lastname: string;
    role: 'AYUDANTE' | 'TUTOR';
  }) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<Ctx | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshMe = useCallback(async () => {
    const { access } = getTokens();
    if (!access) {
      setMe(null);
      return;
    }
    const { data } = await api.get<Me>('/users/me');
    setMe(data);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        await refreshMe();
      } catch {
        clearTokens();
        setMe(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [refreshMe]);

  const login = async (email: string, password: string) => {
    const { data } = await api.post<{ accessToken: string; refreshToken: string }>(
      '/auth/login',
      { email, password },
    );
    setTokens(data.accessToken, data.refreshToken);
    await refreshMe();
  };

  const registerStudent = async (p: {
    email: string;
    password: string;
    name: string;
    lastname: string;
    idCard: string;
  }) => {
    const { data } = await api.post<{ accessToken: string; refreshToken: string }>(
      '/auth/register/student',
      p,
    );
    setTokens(data.accessToken, data.refreshToken);
    await refreshMe();
  };

  const registerAssistant = async (p: {
    email: string;
    password: string;
    name: string;
    lastname: string;
    role: 'AYUDANTE' | 'TUTOR';
  }) => {
    const { data } = await api.post<{ accessToken: string; refreshToken: string }>(
      '/auth/register/assistant',
      p,
    );
    setTokens(data.accessToken, data.refreshToken);
    await refreshMe();
  };

  const logout = () => {
    clearTokens();
    setMe(null);
  };

  const value = useMemo(
    () => ({
      me,
      loading,
      refreshMe,
      login,
      registerStudent,
      registerAssistant,
      logout,
    }),
    [me, loading, refreshMe],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const v = useContext(AuthContext);
  if (!v) throw new Error('useAuth missing provider');
  return v;
}
