import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('recto_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('recto_token');
      if (storedToken) {
        try {
          const user = await authService.getMe();
          setCurrentUser(user);
        } catch (error) {
          console.error('Failed to load authenticated user:', error);
          localStorage.removeItem('recto_token');
          setToken(null);
          setCurrentUser(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (username, password) => {
    const data = await authService.login({ username, password });
    localStorage.setItem('recto_token', data.access_token);
    setToken(data.access_token);
    setCurrentUser(data.user);
    return data.user;
  };

  const register = async ({ username, email, password, display_name }) => {
    const data = await authService.register({ username, email, password, display_name });
    localStorage.setItem('recto_token', data.access_token);
    setToken(data.access_token);
    setCurrentUser(data.user);
    return data.user;
  };

  const logout = async () => {
    await authService.logout();
    localStorage.removeItem('recto_token');
    setToken(null);
    setCurrentUser(null);
  };

  const updateUser = (updatedData) => {
    setCurrentUser((prev) => (prev ? { ...prev, ...updatedData } : null));
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        token,
        loading,
        isAuthenticated: !!currentUser,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
