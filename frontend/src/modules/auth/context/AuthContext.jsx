/* global atob */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  setAccessToken as setClientAccessToken,
  setUnauthorizedHandler,
} from '../../../services/apiClient.js';
import authService from '../services/authService.js';

const AuthContext = createContext(null);

function isJwtExpired(token) {
  if (!token || typeof token !== 'string') return true;
  try {
    const payloadPart = token.split('.')[1];
    if (!payloadPart) return true;
    const base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
    const json = atob(base64);
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed.exp !== 'number') return false;
    return parsed.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

/**
 * Centralized in-memory Authentication Context for NearMate (Module 1).
 * Note: Access tokens are kept in memory only (not localStorage/sessionStorage),
 * so refreshing the browser clears the session until a refresh-cookie flow is added.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const clearAuth = useCallback(() => {
    setClientAccessToken(null);
    setAccessToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearAuth();
    });
    return () => {
      setUnauthorizedHandler(null);
    };
  }, [clearAuth]);

  const applyAuthSession = useCallback((data) => {
    const nextToken = data?.tokens?.accessToken || null;
    const nextUser = data?.user || null;
    setClientAccessToken(nextToken);
    setAccessToken(nextToken);
    setUser(nextUser);
  }, []);

  const login = useCallback(
    async ({ identifier, password }) => {
      setIsLoading(true);
      try {
        const result = await authService.login({ identifier, password });
        applyAuthSession(result?.data);
        return result;
      } finally {
        setIsLoading(false);
      }
    },
    [applyAuthSession]
  );

  const register = useCallback(
    async (payload) => {
      setIsLoading(true);
      try {
        const result = await authService.register(payload);
        applyAuthSession(result?.data);
        return result;
      } finally {
        setIsLoading(false);
      }
    },
    [applyAuthSession]
  );

  const registerProvider = useCallback(
    async (payload) => {
      setIsLoading(true);
      try {
        const result = await authService.registerProvider(payload);
        applyAuthSession(result?.data);
        return result;
      } finally {
        setIsLoading(false);
      }
    },
    [applyAuthSession]
  );

  const fetchCurrentUser = useCallback(async () => {
    if (!accessToken) {
      return null;
    }
    setIsLoading(true);
    try {
      const result = await authService.getMe();
      const nextUser = result?.data?.user || null;
      setUser(nextUser);
      return nextUser;
    } catch (error) {
      clearAuth();
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [accessToken, clearAuth]);

  const logout = useCallback(async () => {
    setIsLoading(true);
    try {
      if (accessToken && !isJwtExpired(accessToken)) {
        await authService.logout();
      }
    } catch {
      // Ignore expired/unauthorized errors during logout so local session clears cleanly
    } finally {
      clearAuth();
      setIsLoading(false);
    }
  }, [accessToken, clearAuth]);

  const value = useMemo(
    () => ({
      user,
      accessToken,
      isAuthenticated: Boolean(accessToken && user),
      isLoading,
      login,
      register,
      registerProvider,
      logout,
      fetchCurrentUser,
      clearAuth,
    }),
    [
      user,
      accessToken,
      isLoading,
      login,
      register,
      registerProvider,
      logout,
      fetchCurrentUser,
      clearAuth,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook to access NearMate authentication state and actions.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}

export default AuthContext;
