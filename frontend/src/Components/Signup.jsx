import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Signup = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { signup } = useAuth();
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
    
    if (!formData.name || !formData.email || !formData.password) {
      setError('Please fill in all fields');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (!formData.email.includes('@')) {
      setError('Please make sure your email contains "@"');
      return;
    }

    setError('');
    setLoading(true);

    const result = await signup(formData.name, formData.email, formData.password);

    if (result.success) {
      // NEW: Redirect to OTP verification instead of dashboard
      if (result.message.includes('verification code')) {
        navigate('/verify-otp', { state: { email: formData.email } });
      } else {
        navigate('/dashboard');
      }
    } else {
      setError(result.message);
    }

    setLoading(false);
  };

  return (
    <div className="container">
      <div className="form-box">
        <h2>Create Account</h2>
        
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <input 
              type="text" 
              name="name"
              value={formData.name}
              onChange={handleChange}
              required 
              placeholder=" " 
              disabled={loading}
            />
            <label>Full Name</label>
          </div>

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
              minLength="6"
            />
            <label>Password</label>
          </div>

          <button 
            className="submit-btn" 
            type="submit" 
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Signup'}
          </button>

          <p className="switch">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Signup;