import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Bell,
  User,
  Radio,
  LogOut,
  LogIn,
  X,
  ShieldCheck
} from 'lucide-react';
import { recentAlerts } from '../../data/sampleData.js';
import { useAuth } from '../../context/AuthContext.jsx';
import AuthModal from '../auth/AuthModal.jsx';
import './Header.css';

const routeTitles = {
  '/': 'Home Dashboard',
  '/scanner': 'QR Code Scanner',
  '/analyzer': 'QR Security Analyzer',
  '/phishing': 'Phishing & Domain Detector',
  '/reputation': 'URL Reputation & Blacklist',
  '/threat-intel': 'Threat Intelligence Feeds',
  '/threat-analytics': 'Threat Analytics & Visuals',
  '/history': 'Scan History & Forensic Logs',
  '/reports': 'Executive Security Reports',
  '/users': 'User & Role Management',
  '/settings': 'System Settings & Config'
};

export default function Header({ onMenuClick }) {
  const location = useLocation();
  const navigate = useNavigate();
  const currentTitle = routeTitles[location.pathname] || 'QRShield AI Platform';

  const { user, isAuthenticated, logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleGlobalSearch = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    if (/^https?:\/\//i.test(trimmed)) {
      navigate(`/analyzer?url=${encodeURIComponent(trimmed)}`);
    } else {
      navigate(`/history?search=${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <>
      <header className="app-header">
        {/* Left: Mobile Toggle & Page Title */}
        <div className="header-left">
          <button className="menu-toggle-btn" onClick={onMenuClick} aria-label="Toggle navigation">
            <Menu size={20} />
          </button>

          <div className="header-title-box">
            <span className="header-breadcrumb">Platform / Modules</span>
            <h1 className="header-page-title">{currentTitle}</h1>
          </div>
        </div>

        {/* Center: Global Search Bar */}
        <div className="header-center">
          <form onSubmit={handleGlobalSearch} className="global-search-wrapper">
            <Search className="search-icon" size={17} />
            <input
              type="text"
              placeholder="Search URL, scan ID, domain (press Enter)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="global-search-input"
            />
            {searchQuery && (
              <button type="button" className="search-clear-btn" onClick={() => setSearchQuery('')} aria-label="Clear search">
                <X size={14} />
              </button>
            )}
          </form>
        </div>

        {/* Right: Threat Feed Status, Notifications & Profile */}
        <div className="header-right">
          {/* Threat Feed Status */}
          <div className="threat-feed-pill">
            <Radio size={14} className="feed-pulse-icon" />
            <span className="feed-text">Feed: <strong>Live</strong></span>
          </div>

          {/* Notification Bell */}
          <div className="notification-container">
            <button
              className={`header-action-btn ${showNotifications ? 'active' : ''}`}
              onClick={() => setShowNotifications(!showNotifications)}
              title="Threat Alerts"
            >
              <Bell size={18} />
              <span className="notification-badge">{recentAlerts.length}</span>
            </button>

            {showNotifications && (
              <div className="notifications-dropdown">
                <div className="dropdown-header">
                  <h4>Active Threat Alerts</h4>
                  <span className="badge badge-high">{recentAlerts.length} Active</span>
                </div>
                <div className="alerts-list">
                  {recentAlerts.map(alert => (
                    <div key={alert.id} className="alert-item">
                      <div className="alert-meta">
                        <span className={`badge ${alert.severity === 'Critical' ? 'badge-critical' : 'badge-high'}`}>
                          {alert.severity}
                        </span>
                        <span className="alert-time">{alert.timestamp}</span>
                      </div>
                      <p className="alert-title">{alert.title}</p>
                      <p className="alert-desc">{alert.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Chip / Sign In Button */}
          {isAuthenticated && user ? (
            <div style={{ position: 'relative' }}>
              <div
                className="user-profile-chip"
                onClick={() => setShowUserMenu(!showUserMenu)}
                style={{ cursor: 'pointer' }}
              >
                <div className="user-avatar">
                  <User size={18} color="#00f5d4" />
                </div>
                <div className="user-details">
                  <span className="user-name">{user.username || 'SecOps Admin'}</span>
                  <span className="user-role" style={{ textTransform: 'capitalize' }}>
                    {user.role === 'admin' ? 'SecOps Administrator' : user.role || 'Analyst'}
                  </span>
                </div>
              </div>

              {/* User Dropdown Menu */}
              {showUserMenu && (
                <div className="notifications-dropdown" style={{ width: '220px', padding: '10px' }}>
                  <div style={{ padding: '8px', borderBottom: '1px solid var(--border-color)', marginBottom: '8px' }}>
                    <p style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fff' }}>{user.email}</p>
                    <span className="badge badge-low" style={{ marginTop: '4px' }}>JWT Active</span>
                  </div>
                  <button
                    className="btn-secondary btn-sm"
                    style={{ width: '100%', justifyContent: 'flex-start', color: 'var(--risk-critical)' }}
                    onClick={() => { logout(); setShowUserMenu(false); }}
                  >
                    <LogOut size={14} />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button className="btn-primary btn-sm" onClick={() => setShowAuthModal(true)}>
              <LogIn size={14} />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </header>

      {/* Authentication Modal */}
      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </>
  );
}
