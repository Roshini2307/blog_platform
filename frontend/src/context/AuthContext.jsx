import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { loginUser, registerUser, fetchCurrentUser } from '../api/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('blog_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(true);

  // On mount, verify any stored token is still valid against the server.
  useEffect(() => {
    const token = localStorage.getItem('blog_token');
    if (!token) {
      setLoading(false);
      return;
    }
    fetchCurrentUser()
      .then(({ user: freshUser }) => {
        setUser(freshUser);
        localStorage.setItem('blog_user', JSON.stringify(freshUser));
      })
      .catch(() => {
        setUser(null);
        localStorage.removeItem('blog_token');
        localStorage.removeItem('blog_user');
      })
      .finally(() => setLoading(false));
  }, []);

  const persistSession = (userData, token) => {
    localStorage.setItem('blog_token', token);
    localStorage.setItem('blog_user', JSON.stringify(userData));
    setUser(userData);
  };

  const login = useCallback(async (credentials) => {
    const { user: userData, token } = await loginUser(credentials);
    persistSession(userData, token);
    return userData;
  }, []);

  const register = useCallback(async (details) => {
    const { user: userData, token } = await registerUser(details);
    persistSession(userData, token);
    return userData;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('blog_token');
    localStorage.removeItem('blog_user');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
