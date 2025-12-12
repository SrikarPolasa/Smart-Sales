import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';

const Navbar = () => {
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
  };

  return (
    <>
      <nav>
        <div className="nav-left">
          <button className="menu-btn" onClick={() => setIsSidebarOpen(true)}>
            ☰
          </button>
          <Link to="/dashboard" style={{ textDecoration: 'none', color: 'inherit' }}>
            <h2 style={{ cursor: 'pointer' }}>Smart Sales</h2>
          </Link>
        </div>
        <div className="nav-btns">
          {user ? (
            <>
              <span className="welcome-text">Welcome, {user.name}</span>
              <Link to="/dashboard" className="nav-button dashboard-btn">Dashboard</Link>
              <Link to="/prediction" className="nav-button prediction-btn">Sales Prediction</Link>
              <Link to="/profile" className="nav-button profile-btn">Profile</Link>
              <Link to="/notifications" className="nav-button notifications-btn">Notifications</Link>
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
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
    </>
  );
};

export default Navbar;