import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout.jsx';

// 11 Core Pages
import DashboardPage from './pages/DashboardPage.jsx';
import ScannerPage from './pages/ScannerPage.jsx';
import SecurityAnalyzerPage from './pages/SecurityAnalyzerPage.jsx';
import PhishingDetectorPage from './pages/PhishingDetectorPage.jsx';
import UrlReputationPage from './pages/UrlReputationPage.jsx';
import ThreatIntelPage from './pages/ThreatIntelPage.jsx';
import AnalyticsPage from './pages/AnalyticsPage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import UserManagementPage from './pages/UserManagementPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
        {/* 1. Home Dashboard with dynamic >4 Operations section */}
        <Route index element={<DashboardPage />} />

        {/* 2. QR Code Scanner */}
        <Route path="scanner" element={<ScannerPage />} />

        {/* 3. QR Security Analyzer */}
        <Route path="analyzer" element={<SecurityAnalyzerPage />} />

        {/* 4. Phishing Detector */}
        <Route path="phishing" element={<PhishingDetectorPage />} />

        {/* 5. URL Reputation Checker */}
        <Route path="reputation" element={<UrlReputationPage />} />

        {/* 6. Threat Intelligence */}
        <Route path="threat-intel" element={<ThreatIntelPage />} />

        {/* 7. Threat Analytics */}
        <Route path="threat-analytics" element={<AnalyticsPage />} />

        {/* 8. Scan History */}
        <Route path="history" element={<HistoryPage />} />

        {/* 9. Security Reports */}
        <Route path="reports" element={<ReportsPage />} />

        {/* 10. User Management */}
        <Route path="users" element={<UserManagementPage />} />

        {/* 11. Settings */}
        <Route path="settings" element={<SettingsPage />} />

        {/* Fallback to Home Dashboard */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
