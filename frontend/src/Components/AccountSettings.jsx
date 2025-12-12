import React, { useState } from 'react';
import API_BASE from '../config/api';

const AccountSettings = () => {
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPasswords(prevPasswords => ({
      ...prevPasswords,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (passwords.newPassword !== passwords.confirmPassword) {
      setMessage({ type: 'error', text: "New passwords don't match" });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword })
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: data.message });
        setPasswords({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      } else {
        setMessage({ type: 'error', text: data.message });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to change password' });
    } finally {
      setLoading(false);
    }
  };

  const handleAccountDeletion = async () => {
    if (window.confirm("Are you sure you want to permanently delete your account? This action cannot be undone.")) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE}/delete-account`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        const data = await response.json();
        
        if (data.success) {
          alert("Your account has been deleted.");
          localStorage.removeItem('token');
          window.location.href = '/login';
        } else {
          setMessage({ type: 'error', text: data.message || 'Failed to delete account' });
        }
      } catch (error) {
        setMessage({ type: 'error', text: 'An error occurred. Please try again.' });
      }
    }
  };

  return (
    <div className="container">
      <div className="form-box">
        <h2>Account Settings</h2>
        
        {message.text && (
          <div className={message.type === 'success' ? 'success-message' : 'error-message'}>
            {message.text}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <input 
              type="password" 
              name="currentPassword"
              value={passwords.currentPassword}
              onChange={handleChange}
              required 
              placeholder=" " 
            />
            <label>Current Password</label>
          </div>

          <div className="input-group">
            <input 
              type="password" 
              name="newPassword"
              value={passwords.newPassword}
              onChange={handleChange}
              required 
              placeholder=" " 
            />
            <label>New Password</label>
          </div>

          <div className="input-group">
            <input 
              type="password" 
              name="confirmPassword"
              value={passwords.confirmPassword}
              onChange={handleChange}
              required 
              placeholder=" " 
            />
            <label>Confirm New Password</label>
          </div>

          <button className="submit-btn" type="submit" disabled={loading}>
            {loading ? 'Updating...' : 'Change Password'}
          </button>
        </form>

        <div className="danger-zone">
          <h3>Danger Zone</h3>
          <p>Once you delete your account, there is no going back. Please be certain.</p>
          <button className="delete-account-btn" onClick={handleAccountDeletion}>
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
};

export default AccountSettings;
