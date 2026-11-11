import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('qrshield_user');
    return saved ? JSON.parse(saved) : {
      id: 'USR-ADMIN-01',
      username: 'SecOps Administrator',
      email: 'analyst@qrshield.io',
      role: 'admin',
      mfaEnabled: true
    };
  });

  const [token, setToken] = useState(() => localStorage.getItem('qrshield_token') || 'demo_jwt_token_active');
  const [isAuthenticated, setIsAuthenticated] = useState(Boolean(user));

  useEffect(() => {
    if (user && token) {
      localStorage.setItem('qrshield_user', JSON.stringify(user));
      localStorage.setItem('qrshield_token', token);
      setIsAuthenticated(true);
    } else {
      localStorage.removeItem('qrshield_user');
      localStorage.removeItem('qrshield_token');
      setIsAuthenticated(false);
    }
  }, [user, token]);

  const login = async (email, password) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      setUser(data.user);
      setToken(data.token);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const register = async (username, email, password, role = 'analyst') => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password, role })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      setUser(data.user);
      setToken(data.token);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
