import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <nav>
      <h2>Smart Sales</h2>
      <div className="nav-btns">
        {user ? (
          <>
            <span className="welcome-text">Welcome, {user.name}</span>
            <Link to="/dashboard" className="nav-button dashboard-btn">Dashboard</Link>
            <Link to="/prediction" className="nav-button prediction-btn">Sales Prediction</Link>
            <button onClick={handleLogout} className="nav-button logout-btn">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-button login-btn">Login</Link>
            <Link to="/signup" className="nav-button signup-btn">Signup</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;