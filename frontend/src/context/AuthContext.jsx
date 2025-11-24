import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ✅ IMPORTANT: This points to your Flask backend
  const API_BASE = 'http://localhost:5000/api/auth';

  // Get token from localStorage
  const getToken = () => {
    return localStorage.getItem('token');
  };

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = getToken();
      if (token) {
        console.log('🔍 Checking auth status with token...');
        const response = await fetch(`${API_BASE}/verify`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          console.log('✅ User verified:', data.user);
          setUser(data.user);
        } else {
          console.log('❌ Token invalid, removing from storage');
          localStorage.removeItem('token');
        }
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      console.log('🔐 Attempting login...');
      const response = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      console.log('📡 Login API Response:', data);

      if (data.success) {
        console.log('✅ Login successful, storing token');
        localStorage.setItem('token', data.token);
        setUser(data.user);
        return { success: true, message: data.message };
      } else {
        console.log('❌ Login failed:', data.message);
        return { success: false, message: data.message };
      }
    } catch (error) {
      console.error('💥 Login network error:', error);
      return { success: false, message: 'Network error. Make sure backend is running on port 5000.' };
    }
  };

  const signup = async (name, email, password) => {
    try {
      console.log('📝 Attempting signup...');
      const response = await fetch(`${API_BASE}/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();
      console.log('📡 Signup API Response:', data);

      if (data.success) {
        console.log('✅ Signup successful, storing token');
        localStorage.setItem('token', data.token);
        setUser(data.user);
        return { success: true, message: data.message };
      } else {
        console.log('❌ Signup failed:', data.message);
        return { success: false, message: data.message };
      }
    } catch (error) {
      console.error('💥 Signup network error:', error);
      return { success: false, message: 'Network error. Make sure backend is running on port 5000.' };
    }
  };

  const logout = () => {
    console.log('🚪 Logging out...');
    localStorage.removeItem('token');
    setUser(null);
  };

  // ✅ ADD TOKEN TO THE CONTEXT VALUE
  const value = {
    user,
    token: getToken(), // This will get the current token from localStorage
    login,
    signup,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};