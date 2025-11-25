import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();

  const sidebarStyles = {
    overlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      background: 'rgba(0, 0, 0, 0.5)',
      zIndex: 998,
      opacity: isOpen ? 1 : 0,
      visibility: isOpen ? 'visible' : 'hidden',
      transition: 'all 0.3s ease',
    },
    sidebar: {
      position: 'fixed',
      top: 0,
      left: isOpen ? 0 : '-300px',
      width: '300px',
      height: '100%',
      background: 'white',
      boxShadow: '2px 0 10px rgba(0, 0, 0, 0.1)',
      zIndex: 999,
      transition: 'left 0.3s ease',
      overflowY: 'auto',
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '1rem',
      borderBottom: '1px solid #eee',
    },
    closeBtn: {
      background: 'none',
      border: 'none',
      fontSize: '1.5rem',
      cursor: 'pointer',
      color: '#666',
    },
    content: {
      padding: '1rem',
    },
    userSection: {
      display: 'flex',
      alignItems: 'center',
      marginBottom: '2rem',
      paddingBottom: '1rem',
      borderBottom: '1px solid #eee',
    },
    avatar: {
      width: '50px',
      height: '50px',
      borderRadius: '50%',
      background: '#007bff',
      color: 'white',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: 'bold',
      fontSize: '1.2rem',
      marginRight: '1rem',
    },
    name: {
      margin: 0,
      fontWeight: 'bold',
      color: '#333',
    },
    email: {
      margin: 0,
      color: '#666',
      fontSize: '0.9rem',
    },
    links: {
      listStyle: 'none',
      padding: 0,
      margin: 0,
    },
    linkItem: {
      marginBottom: '0.5rem',
    },
    link: {
      display: 'block',
      padding: '0.75rem 1rem',
      color: '#333',
      textDecoration: 'none',
      borderRadius: '8px',
      transition: 'background 0.3s ease',
    },
    linkHover: {
      background: '#f5f5f5',
    },
    footer: {
      marginTop: '2rem',
      paddingTop: '1rem',
      borderTop: '1px solid #eee',
    },
    logoutBtn: {
      width: '100%',
      padding: '0.75rem',
      background: '#dc3545',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '1rem',
    },
  };

  return (
    <>
      <div 
        style={sidebarStyles.overlay} 
        onClick={onClose}
      ></div>
      <div style={sidebarStyles.sidebar}>
        <div style={sidebarStyles.header}>
            <h3>Menu</h3>
            <button 
              style={sidebarStyles.closeBtn} 
              onClick={onClose}
            >
              &times;
            </button>
        </div>
        <div style={sidebarStyles.content}>
            {user && (
                <div style={sidebarStyles.userSection}>
                    <div style={sidebarStyles.avatar}>
                        {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <div>
                        <p style={sidebarStyles.name}>{user.name}</p>
                        <p style={sidebarStyles.email}>{user.email}</p>
                    </div>
                </div>
            )}
            
            <ul style={sidebarStyles.links}>
                <li style={sidebarStyles.linkItem}>
                  <Link 
                    to="/dashboard" 
                    onClick={onClose}
                    style={sidebarStyles.link}
                    onMouseEnter={(e) => e.target.style.background = '#f5f5f5'}
                    onMouseLeave={(e) => e.target.style.background = ''}
                  >
                    Dashboard
                  </Link>
                </li>
                <li style={sidebarStyles.linkItem}>
                  <Link 
                    to="/prediction" 
                    onClick={onClose}
                    style={sidebarStyles.link}
                    onMouseEnter={(e) => e.target.style.background = '#f5f5f5'}
                    onMouseLeave={(e) => e.target.style.background = ''}
                  >
                    Sales Prediction
                  </Link>
                </li>
                <li style={sidebarStyles.linkItem}>
                  <Link 
                    to="/profile" 
                    onClick={onClose}
                    style={sidebarStyles.link}
                    onMouseEnter={(e) => e.target.style.background = '#f5f5f5'}
                    onMouseLeave={(e) => e.target.style.background = ''}
                  >
                    Profile Settings
                  </Link>
                </li>
                <li style={sidebarStyles.linkItem}>
                  <Link 
                    to="/account" 
                    onClick={onClose}
                    style={sidebarStyles.link}
                    onMouseEnter={(e) => e.target.style.background = '#f5f5f5'}
                    onMouseLeave={(e) => e.target.style.background = ''}
                  >
                    Account Settings
                  </Link>
                </li>
                <li style={sidebarStyles.linkItem}>
                  <Link 
                    to="/notifications" 
                    onClick={onClose}
                    style={sidebarStyles.link}
                    onMouseEnter={(e) => e.target.style.background = '#f5f5f5'}
                    onMouseLeave={(e) => e.target.style.background = ''}
                  >
                    Notifications
                  </Link>
                </li>
                <li style={sidebarStyles.linkItem}>
                  <Link 
                    to="/help" 
                    onClick={onClose}
                    style={sidebarStyles.link}
                    onMouseEnter={(e) => e.target.style.background = '#f5f5f5'}
                    onMouseLeave={(e) => e.target.style.background = ''}
                  >
                    Help & Support
                  </Link>
                </li>
                <li style={sidebarStyles.linkItem}>
                  <Link 
                    to="/about" 
                    onClick={onClose}
                    style={sidebarStyles.link}
                    onMouseEnter={(e) => e.target.style.background = '#f5f5f5'}
                    onMouseLeave={(e) => e.target.style.background = ''}
                  >
                    About Us
                  </Link>
                </li>
            </ul>

            {user && (
                <div style={sidebarStyles.footer}>
                    <button 
                      onClick={() => { logout(); onClose(); }} 
                      style={sidebarStyles.logoutBtn}
                      onMouseEnter={(e) => e.target.style.background = '#c82333'}
                      onMouseLeave={(e) => e.target.style.background = '#dc3545'}
                    >
                        Logout
                    </button>
                </div>
            )}
        </div>
      </div>
    </>
  );
};

export default Sidebar;