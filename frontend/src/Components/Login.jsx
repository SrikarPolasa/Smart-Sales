import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      return;
    }

    if (!formData.email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }

    setError('');
    setLoading(true);

    const result = await login(formData.email, formData.password);

    if (result.success) {
      navigate('/dashboard');
    } else {
      // NEW: Handle unverified user
      if (result.message === "Email not verified. Please verify your account.") {
        navigate('/verify-otp', { state: { email: formData.email } });
      } else {
        setError(result.message);
      }
    }

    setLoading(false);
  };

  return (
    <div className="container">
      <div className="form-box">
        <h2>Login</h2>
        
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <input 
              type="email" 
              name="email"
              value={formData.email}
              onChange={handleChange}
              required 
              placeholder=" " 
              disabled={loading}
            />
            <label>Email Address</label>
          </div>

          <div className="input-group">
            <input 
              type="password" 
              name="password"
              value={formData.password}
              onChange={handleChange}
              required 
              placeholder=" " 
              disabled={loading}
            />
            <label>Password</label>
          </div>

          <button 
            className="submit-btn" 
            type="submit" 
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

          <p className="switch">
            Don't have an account? <Link to="/signup">Signup</Link>
          </p>

          {/* NEW: Forgot password link */}
          <p className="switch" style={{ marginTop: '10px' }}>
            <Link to="/forgot-password">Forgot your password?</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;