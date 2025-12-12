import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API_BASE from '../config/api';

const ProfileSettings = () => {
  const { user, loginSuccess } = useAuth(); // We'll need to update user in context
  const [name, setName] = useState(user?.name || '');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name })
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(data.message);
        // Update local user state
        const updatedUser = { ...user, name };
        loginSuccess(token, updatedUser);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="form-box">
        <h2>Profile Settings</h2>
        {message && <div className="success-message" style={{color: 'green', marginBottom: '1rem'}}>{message}</div>}
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <input 
              type="text" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              placeholder=" "
              required 
            />
            <label>Full Name</label>
          </div>
          
          <div className="input-group">
            <input 
              type="email" 
              value={user?.email || ''} 
              disabled
              placeholder=" "
              style={{ background: '#f5f5f5', cursor: 'not-allowed' }}
            />
            <label>Email (Cannot be changed)</label>
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'Updating...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfileSettings;
