import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Shield,
  LayoutDashboard,
  QrCode,
  SearchCode,
  ShieldAlert,
  Globe,
  Radio,
  BarChart3,
  History,
  FileText,
  Users,
  Settings,
  ChevronRight
} from 'lucide-react';
import './Sidebar.css';

const navigationItems = [
  { path: '/', label: 'Home Dashboard', icon: LayoutDashboard },
  { path: '/scanner', label: 'QR Code Scanner', icon: QrCode, badge: 'Live' },
  { path: '/analyzer', label: 'QR Security Analyzer', icon: SearchCode },
  { path: '/phishing', label: 'Phishing Detector', icon: ShieldAlert },
  { path: '/reputation', label: 'URL Reputation', icon: Globe },
  { path: '/threat-intel', label: 'Threat Intelligence', icon: Radio },
  { path: '/threat-analytics', label: 'Threat Analytics', icon: BarChart3 },
  { path: '/history', label: 'Scan History', icon: History },
  { path: '/reports', label: 'Security Reports', icon: FileText },
  { path: '/users', label: 'User Management', icon: Users },
  { path: '/settings', label: 'Settings', icon: Settings }
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}

      <aside className={`app-sidebar ${isOpen ? 'open' : ''}`}>
        {/* Brand Header */}
        <div className="sidebar-brand">
          <div className="brand-icon-wrapper">
            <Shield className="brand-icon" size={26} />
          </div>
          <div className="brand-text">
            <h2>QRShield <span>AI</span></h2>
            <span className="brand-badge">SecOps v1.0</span>
          </div>
        </div>

        {/* Navigation Section */}
        <div className="sidebar-nav-container">
          <span className="nav-group-label">SECURITY MODULES</span>
          <nav className="sidebar-nav">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                  onClick={onClose}
                >
                  <div className="nav-item-content">
                    <Icon className="nav-icon" size={20} />
                    <span className="nav-label">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="nav-badge">{item.badge}</span>
                  )}
                  <ChevronRight className="nav-arrow" size={14} />
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer with Threat Radar Status */}
        <div className="sidebar-footer">
          <div className="telemetry-status">
            <div className="telemetry-indicator" />
            <div className="telemetry-info">
              <span className="telemetry-title">Heuristic Engine</span>
              <span className="telemetry-subtitle">Zero-Day Defense Active</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
