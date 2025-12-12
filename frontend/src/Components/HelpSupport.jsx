import React, { useState } from 'react';
import API_BASE from '../config/api';

const HelpSupport = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus('');

    try {
      const response = await fetch(`${API_BASE}/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, message })
      });

      const data = await response.json();

      if (response.ok) {
        setStatus('success');
        setMessage('');
        setEmail('');
      } else {
        setStatus('error');
      }
    } catch (err) {
      setStatus('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="form-box">
        <h2>Help & Support</h2>
        <p style={{textAlign: 'center', marginBottom: '2rem', color: '#666'}}>
          Have questions? Send us a message and we'll get back to you shortly.
        </p>

        {status === 'success' && (
          <div className="success-message" style={{color: 'green', marginBottom: '1rem', textAlign: 'center'}}>
            Message sent successfully! We'll contact you soon.
          </div>
        )}
        {status === 'error' && (
          <div className="error-message">Failed to send message. Please try again.</div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              placeholder=" "
              required 
            />
            <label>Your Email</label>
          </div>

          <div className="input-group">
            <textarea 
              value={message} 
              onChange={(e) => setMessage(e.target.value)} 
              placeholder=" "
              required
              style={{
                width: '100%',
                padding: '1rem',
                border: '2px solid #ccc',
                borderRadius: '8px',
                minHeight: '150px',
                resize: 'vertical',
                fontFamily: 'inherit'
              }}
            />
            <label style={{top: '1rem', transform: 'none'}}>Message</label>
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default HelpSupport;
