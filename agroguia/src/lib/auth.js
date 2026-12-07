import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, setToken, setUnauthorizedHandler, tokenStore } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const signOut = useCallback(async () => {
    setToken(null);
    await tokenStore.remove();
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(signOut);
    (async () => {
      try {
        const saved = await tokenStore.get();
        if (saved) {
          setToken(saved);
          const data = await api('/auth/me');
          setUser(data.user);
        }
      } catch {
      } finally {
        setLoading(false);
      }
    })();
  }, [signOut]);

  const finishAuth = useCallback(async (data) => {
    setToken(data.token);
    await tokenStore.set(data.token);
    setUser(data.user);
  }, []);

  const signIn = useCallback(
    async (email, password) => {
      await finishAuth(await api('/auth/login', { method: 'POST', body: { email, password } }));
    },
    [finishAuth]
  );

  const signUp = useCallback(
    async (name, email, password) => {
      await finishAuth(
        await api('/auth/register', { method: 'POST', body: { name, email, password } })
      );
    },
    [finishAuth]
  );

  const value = useMemo(
    () => ({ user, loading, signIn, signUp, signOut, isAdmin: user?.role === 'admin' }),
    [user, loading, signIn, signUp, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
