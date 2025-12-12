import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API_BASE from '../config/api';

const VerifyOtp = () => {
  const [otp, setOtp] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();
  const { loginSuccess } = useAuth();

  useEffect(() => {
    // Try to get email from navigation state
    if (location.state && location.state.email) {
      setEmail(location.state.email);
    }
  }, [location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/verify-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, otp }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(data.message);
        
        // Auto-login if token is present
        if (data.token && data.user) {
            loginSuccess(data.token, data.user);
            setTimeout(() => {
                navigate('/dashboard');
            }, 1000);
        } else {
            setTimeout(() => {
                navigate('/login');
            }, 2000);
        }
      } else {
        setError(data.message || 'Verification failed');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="form-box">
        <h2>Verify Account</h2>
        <p style={{textAlign: 'center', marginBottom: '20px', fontSize: '14px', color: '#666'}}>
          Enter the 6-digit code sent to your email.
        </p>
        
        {error && <div className="error-message">{error}</div>}
        {message && <div className="success-message">{message}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
              placeholder=" " 
              disabled={loading}
            />
            <label>Email Address</label>
          </div>

          <div className="input-group">
            <input 
              type="text" 
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              required 
              placeholder=" " 
              maxLength="6"
              disabled={loading}
            />
            <label>6-Digit OTP</label>
          </div>

          <button 
            className="submit-btn" 
            type="submit" 
            disabled={loading}
          >
            {loading ? 'Verifying...' : 'Verify OTP'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default VerifyOtp;
