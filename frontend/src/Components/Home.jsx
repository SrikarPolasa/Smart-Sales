import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="home-container">
      <div className="hero-section">
        <h1>Welcome to Smart Sales</h1>
        <p>Predict Your Profit</p>
        
        {user ? (
          <div className="user-welcome">
            <h2>Hello, {user.name}! 👋</h2>
            <p>You're successfully logged in and ready to explore.</p>
            <div className="cta-buttons">
              <Link to="/dashboard" className="cta-btn primary">Go to Dashboard</Link>
            </div>
          </div>
        ) : (
          <div className="guest-welcome">
            <p>Join thousands of users who trust our platform.</p>
            <div className="cta-buttons">
              <Link to="/login" className="cta-btn primary">Login to Your Account</Link>
              <Link to="/signup" className="cta-btn secondary">Create New Account</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;