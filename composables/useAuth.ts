export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  avatar?: string;
  bio?: string;
  isEmailVerified: boolean;
  isBlocked?: boolean;
}

const ACCESS_KEY = 'helena_access_token';
const REFRESH_KEY = 'helena_refresh_token';

export const useAuth = () => {
  const config = useRuntimeConfig();
  const apiBase = (config.public.apiBase as string || 'https://api.helenaspa.lk').replace(/\/+$/, '');

  const user = useState<AuthUser | null>('auth_user', () => null);
  const accessToken = useState<string | null>('auth_access_token', () => null);
  const refreshToken = useState<string | null>('auth_refresh_token', () => null);
  const initialized = useState<boolean>('auth_initialized', () => false);
  const loading = useState<boolean>('auth_loading', () => false);

  const persistTokens = (access: string | null, refresh: string | null) => {
    accessToken.value = access;
    refreshToken.value = refresh;
    if (import.meta.client) {
      try {
        if (access) localStorage.setItem(ACCESS_KEY, access);
        else localStorage.removeItem(ACCESS_KEY);
        if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
        else localStorage.removeItem(REFRESH_KEY);
      } catch {
        // Ignore storage errors
      }
    }
  };

  const loadStoredTokens = () => {
    if (!import.meta.client) return;
    try {
      accessToken.value = localStorage.getItem(ACCESS_KEY);
      refreshToken.value = localStorage.getItem(REFRESH_KEY);
    } catch {
      accessToken.value = null;
      refreshToken.value = null;
    }
  };

  const clearSession = () => {
    user.value = null;
    persistTokens(null, null);
  };

  const tryRefresh = async (): Promise<boolean> => {
    if (!refreshToken.value) return false;
    try {
      const res = await $fetch<{
        user?: AuthUser;
        access: { token: string };
        refresh: { token: string };
      }>(`${apiBase}/v1/auth/refresh-tokens`, {
        method: 'POST',
        body: { refreshToken: refreshToken.value },
      });
      persistTokens(res.access.token, res.refresh.token);
      if (res.user) user.value = res.user;
      return true;
    } catch {
      clearSession();
      return false;
    }
  };

  const apiFetch = async <T = any>(path: string, options: Record<string, any> = {}): Promise<T> => {
    const doFetch = async () => {
      const headers: Record<string, string> = { ...(options.headers || {}) };
      if (accessToken.value) {
        headers.Authorization = `Bearer ${accessToken.value}`;
      }
      return await $fetch<T>(`${apiBase}${path}`, {
        ...options,
        headers,
      });
    };

    try {
      return await doFetch();
    } catch (err: any) {
      const status = err?.statusCode || err?.response?.status;
      if (status === 401 && refreshToken.value) {
        const refreshed = await tryRefresh();
        if (refreshed) {
          return await doFetch();
        }
      }
      throw err;
    }
  };

  const initAuth = async () => {
    if (!import.meta.client || initialized.value) return;
    loading.value = true;
    loadStoredTokens();
    if (accessToken.value) {
      try {
        user.value = await apiFetch<AuthUser>('/v1/users/me');
      } catch {
        clearSession();
      }
    }
    initialized.value = true;
    loading.value = false;
  };

  const refreshMe = async () => {
    if (!accessToken.value) return null;
    try {
      user.value = await apiFetch<AuthUser>('/v1/users/me');
      return user.value;
    } catch {
      clearSession();
      return null;
    }
  };

  const login = async (email: string, password: string, captchaToken = '') => {
    const res = await $fetch<{
      user: AuthUser;
      tokens: { access: { token: string }; refresh: { token: string } };
    }>(`${apiBase}/v1/auth/login`, {
      method: 'POST',
      body: { email, password, captchaToken },
    });
    persistTokens(res.tokens.access.token, res.tokens.refresh.token);
    user.value = res.user;
    initialized.value = true;
    return res.user;
  };

  const register = async (name: string, email: string, password: string, captchaToken = '') => {
    const res = await $fetch<{
      user: AuthUser;
      tokens: { access: { token: string }; refresh: { token: string } };
    }>(`${apiBase}/v1/auth/register`, {
      method: 'POST',
      body: { name, email, password, captchaToken },
    });
    persistTokens(res.tokens.access.token, res.tokens.refresh.token);
    user.value = res.user;
    initialized.value = true;
    return res.user;
  };

  const loginWithGoogle = async (idToken: string) => {
    const res = await $fetch<{
      user: AuthUser;
      tokens: { access: { token: string }; refresh: { token: string } };
    }>(`${apiBase}/v1/auth/google`, {
      method: 'POST',
      body: { idToken },
    });
    persistTokens(res.tokens.access.token, res.tokens.refresh.token);
    user.value = res.user;
    initialized.value = true;
    return res.user;
  };

  const logout = async () => {
    const rt = refreshToken.value;
    clearSession();
    if (rt) {
      await $fetch(`${apiBase}/v1/auth/logout`, {
        method: 'POST',
        body: { refreshToken: rt },
      }).catch(() => {});
    }
  };

  const sendVerificationEmail = async () => {
    await apiFetch('/v1/auth/send-verification-email', { method: 'POST' });
  };

  const getErrorMessage = (err: any, fallback = 'Something went wrong. Please try again.') => {
    return err?.data?.message || err?.response?._data?.message || err?.message || fallback;
  };

  return {
    apiBase,
    user,
    accessToken,
    initialized,
    loading,
    isAuthenticated: computed(() => !!user.value),
    isAdmin: computed(() => user.value?.role === 'admin'),
    isVerified: computed(() => {
      if (!config.public.requireEmailVerification) return !!user.value;
      return !!user.value?.isEmailVerified || user.value?.role === 'admin';
    }),
    requireEmailVerification: computed(() => !!config.public.requireEmailVerification),
    initAuth,
    refreshMe,
    apiFetch,
    login,
    register,
    loginWithGoogle,
    logout,
    sendVerificationEmail,
    getErrorMessage,
  };
};
