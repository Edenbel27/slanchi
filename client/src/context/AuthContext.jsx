import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('slanchi_token') || localStorage.getItem('herspace_token');
    if (token) {
      api.get('/auth/me')
        .then(res => setUser(res.data.data))
        .catch(() => {
          localStorage.removeItem('slanchi_token');
          localStorage.removeItem('slanchi_user');
          localStorage.removeItem('herspace_token');
          localStorage.removeItem('herspace_user');
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      localStorage.removeItem('slanchi_user');
      localStorage.removeItem('herspace_user');
      setLoading(false);
    }
  }, []);

  async function register(email, password, displayName) {
    const normalizedEmail = email.trim().toLowerCase();
    await api.post('/auth/register', { email: normalizedEmail, password, displayName });
    return login(normalizedEmail, password);
  }

  async function login(email, password) {
    const normalizedEmail = email.trim().toLowerCase();
    const res = await api.post('/auth/login', { email: normalizedEmail, password });
    const { token, ...userData } = res.data.data;
    userData.email = userData.email || normalizedEmail;
    localStorage.setItem('slanchi_token', token);
    localStorage.setItem('slanchi_user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  }

  async function logout() {
    try { await api.post('/auth/logout'); } catch {}
    localStorage.removeItem('slanchi_token');
    localStorage.removeItem('slanchi_user');
    localStorage.removeItem('herspace_token');
    localStorage.removeItem('herspace_user');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
