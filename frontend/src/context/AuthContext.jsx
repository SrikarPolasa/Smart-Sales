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

  // NEW: Login success handler for OTP flow
  const loginSuccess = (token, userData) => {
    localStorage.setItem('token', token);
    setUser(userData);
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
        // NEW: Handle different success cases
        if (data.token) {
          // User created and verified immediately (legacy flow)
          console.log('✅ Signup successful with immediate verification');
          localStorage.setItem('token', data.token);
          setUser(data.user);
          return { success: true, message: data.message, requiresVerification: false };
        } else {
          // User created but requires OTP verification
          console.log('✅ Signup successful, requires OTP verification');
          return { 
            success: true, 
            message: data.message, 
            requiresVerification: true,
            email: data.email 
          };
        }
      } else {
        console.log('❌ Signup failed:', data.message);
        return { success: false, message: data.message };
      }
    } catch (error) {
      console.error('💥 Signup network error:', error);
      return { success: false, message: 'Network error. Make sure backend is running on port 5000.' };
    }
  };

  // NEW: OTP Verification function
  const verifyOtp = async (email, otp) => {
    try {
      console.log('🔑 Verifying OTP...');
      const response = await fetch(`${API_BASE}/verify-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, otp }),
      });

      const data = await response.json();
      console.log('📡 OTP Verification Response:', data);

      if (data.success) {
        console.log('✅ OTP verified successfully');
        if (data.token && data.user) {
          localStorage.setItem('token', data.token);
          setUser(data.user);
        }
        return { success: true, message: data.message };
      } else {
        console.log('❌ OTP verification failed:', data.message);
        return { success: false, message: data.message };
      }
    } catch (error) {
      console.error('💥 OTP verification network error:', error);
      return { success: false, message: 'Network error. Please try again.' };
    }
  };

  // NEW: Forgot password function
  const forgotPassword = async (email) => {
    try {
      console.log('📧 Sending password reset OTP...');
      const response = await fetch(`${API_BASE}/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();
      console.log('📡 Forgot Password Response:', data);

      if (data.success) {
        console.log('✅ Password reset OTP sent');
        return { success: true, message: data.message };
      } else {
        console.log('❌ Password reset failed:', data.message);
        return { success: false, message: data.message };
      }
    } catch (error) {
      console.error('💥 Forgot password network error:', error);
      return { success: false, message: 'Network error. Please try again.' };
    }
  };

  // NEW: Reset password function
  const resetPassword = async (email, otp, newPassword) => {
    try {
      console.log('🔄 Resetting password...');
      const response = await fetch(`${API_BASE}/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, otp, password: newPassword }),
      });

      const data = await response.json();
      console.log('📡 Reset Password Response:', data);

      if (data.success) {
        console.log('✅ Password reset successful');
        return { success: true, message: data.message };
      } else {
        console.log('❌ Password reset failed:', data.message);
        return { success: false, message: data.message };
      }
    } catch (error) {
      console.error('💥 Reset password network error:', error);
      return { success: false, message: 'Network error. Please try again.' };
    }
  };

  const logout = () => {
    console.log('🚪 Logging out...');
    localStorage.removeItem('token');
    setUser(null);
  };

  // ✅ UPDATED CONTEXT VALUE WITH NEW FUNCTIONS
  const value = {
    user,
    token: getToken(),
    login,
    signup,
    logout,
    loading,
    // NEW FUNCTIONS:
    loginSuccess,
    verifyOtp,
    forgotPassword,
    resetPassword
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};