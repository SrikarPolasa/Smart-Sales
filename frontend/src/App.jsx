import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './Components/Navbar';
import Login from './Components/Login';
import Signup from './Components/Signup';
import Home from './Components/Home';

// Dashboard Componenta
// Dashboard Component
// Updated Dashboard Component
// Professional Dashboard Component
const Dashboard = () => {
  const { user } = useAuth();
  
  // Function to handle redirection to AI Sales Prediction page
  const handleAISalesPrediction = () => {
    // Replace with your friend's actual URL
    window.location.href = 'https://your-friend-page-url.com';
  };
  
  return (
    <div className="dashboard-container">
      <div className="dashboard-content">
        {/* Header Section */}
        <div className="dashboard-header">
          <h1>Sales Intelligence Dashboard</h1>
          <p>Advanced analytics and predictive insights for your sales performance</p>
        </div>

        {/* User Welcome Card */}
        <div className="user-welcome-card">
          <div className="user-avatar">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="user-info">
            <h2>Welcome back, {user?.name}! 👋</h2>
            <p>Ready to unlock your sales potential with AI-powered insights</p>
            <div className="user-details">
              <span className="detail-item">
                <strong>Email:</strong> {user?.email}
              </span>
              <span className="detail-item">
                <strong>Status:</strong> <span className="status-active">Active</span>
              </span>
            </div>
          </div>
        </div>

        {/* Quick Actions Grid */}
        <div className="actions-grid">
          <div 
            className="action-card primary-action"
            onClick={handleAISalesPrediction}
          >
            <div className="action-icon">🤖</div>
            <div className="action-content">
              <h3>AI Sales Prediction</h3>
              <p>Access advanced machine learning models for accurate sales forecasting</p>
              <span className="action-badge">New</span>
            </div>
            <div className="action-arrow">→</div>
          </div>

          <div className="action-card">
            <div className="action-icon">📊</div>
            <div className="action-content">
              <h3>Sales Analytics</h3>
              <p>Comprehensive sales data visualization and performance metrics</p>
            </div>
            <div className="action-arrow">→</div>
          </div>

          <div className="action-card">
            <div className="action-icon">👥</div>
            <div className="action-content">
              <h3>Customer Insights</h3>
              <p>Deep dive into customer behavior and segmentation analysis</p>
            </div>
            <div className="action-arrow">→</div>
          </div>

          <div className="action-card">
            <div className="action-icon">📈</div>
            <div className="action-content">
              <h3>Performance Reports</h3>
              <p>Generate detailed sales performance and trend analysis reports</p>
            </div>
            <div className="action-arrow">→</div>
          </div>
        </div>

        {/* Features Section */}
        <div className="features-section">
          <h3>Platform Capabilities</h3>
          <div className="features-grid">
            <div className="feature-item">
              <div className="feature-icon">🔒</div>
              <h4>Secure Authentication</h4>
              <p>Enterprise-grade security with encrypted data protection</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">👤</div>
              <h4>Profile Management</h4>
              <p>Complete control over user profiles and preferences</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">📱</div>
              <h4>Responsive Models</h4>
              <p>Adaptive graph models that work across all devices</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">🎯</div>
              <h4>Accurate Predictions</h4>
              <p>ML-powered forecasting with 95%+ accuracy rate</p>
            </div>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="stats-overview">
          <div className="stat-card">
            <div className="stat-value">24/7</div>
            <div className="stat-label">Uptime</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">99.9%</div>
            <div className="stat-label">Accuracy</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">500+</div>
            <div className="stat-label">Active Users</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">1M+</div>
            <div className="stat-label">Predictions</div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }
  
  return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } 
              />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;