import React, { useState, useEffect } from 'react';
import API_BASE from '../config/api';

const Notifications = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/logs`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok) {
        setLogs(data.logs);
      } else {
        setError('Failed to fetch logs');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="form-box" style={{maxWidth: '800px'}}>
        <h2>Activity Logs</h2>
        {loading ? (
          <p>Loading logs...</p>
        ) : error ? (
          <p className="error-message">{error}</p>
        ) : (
          <div className="logs-list">
            {logs.length === 0 ? (
              <p>No activity logs found.</p>
            ) : (
              <table style={{width: '100%', borderCollapse: 'collapse', textAlign: 'left'}}>
                <thead>
                  <tr style={{borderBottom: '2px solid #eee'}}>
                    <th style={{padding: '1rem'}}>Action</th>
                    <th style={{padding: '1rem'}}>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log._id} style={{borderBottom: '1px solid #eee'}}>
                      <td style={{padding: '1rem'}}>
                        <span style={{
                          padding: '0.25rem 0.75rem',
                          borderRadius: '20px',
                          background: log.action === 'LOGIN' ? '#ECFDF5' : '#FEF2F2',
                          color: log.action === 'LOGIN' ? '#059669' : '#DC2626',
                          fontWeight: '600',
                          fontSize: '0.9rem'
                        }}>
                          {log.action}
                        </span>
                      </td>
                      <td style={{padding: '1rem', color: '#666'}}>
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
