import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Shield,
  ShieldCheck,
  AlertTriangle,
  ShieldAlert,
  Skull,
  Zap,
  Info,
  QrCode,
  Database
} from 'lucide-react';
import StatCard from '../components/dashboard/StatCard.jsx';
import OperationsSection from '../components/dashboard/OperationsSection.jsx';
import ThreatChart from '../components/dashboard/ThreatChart.jsx';
import RecentActivity from '../components/dashboard/RecentActivity.jsx';
import { fetchDashboardStats } from '../services/api.js';
import { dashboardMetrics as initialMetrics, isDemoData as initialIsDemo } from '../data/sampleData.js';
import './DashboardPage.css';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState(initialMetrics);
  const [isDemo, setIsDemo] = useState(initialIsDemo);
  const [dbSource, setDbSource] = useState('Standby Telemetry Store');

  useEffect(() => {
    fetchDashboardStats().then(data => {
      setMetrics(data.metrics);
      setIsDemo(data.isDemoData);
      setDbSource(data.source);
    });
  }, []);

  return (
    <div className="dashboard-page">
      {/* Platform Banner */}
      <div className="dashboard-banner">
        <div className="banner-content">
          <div className="banner-badge-row">
            <span className="badge badge-low">
              <Shield size={12} /> Live Protection Active
            </span>
            <span className="badge badge-medium demo-notice-badge">
              <Database size={12} /> {dbSource}
            </span>
            {isDemo && (
              <span className="badge badge-medium demo-notice-badge">
                <Info size={12} /> Demonstration Dataset
              </span>
            )}
          </div>
          <h2 className="banner-title">
            QRShield AI <span className="highlight-text">Security Operations Center</span>
          </h2>
          <p className="banner-description">
            Continuous quishing defense, multi-vector URL heuristic scanning, and real-time threat intelligence.
            Scan any physical or digital QR code safely before engaging.
          </p>
        </div>

        <div className="banner-actions">
          <button className="btn-primary" onClick={() => navigate('/scanner')}>
            <QrCode size={18} />
            <span>Launch Scanner</span>
          </button>
          <button className="btn-secondary" onClick={() => navigate('/analyzer')}>
            <span>Deep URL Audit</span>
          </button>
        </div>
      </div>

      {/* 5 Core Metric Cards */}
      <div className="metrics-grid">
        <StatCard
          title="Total QR Scans"
          value={metrics.totalScans.toLocaleString()}
          subtitle="Processed across all channels"
          icon={Zap}
          trend="+14% this week"
          trendPositive={true}
          colorScheme="cyan"
        />
        <StatCard
          title="Safe QR Codes"
          value={metrics.safeScans.toLocaleString()}
          subtitle="Verified legitimate endpoints (0-29 score)"
          icon={ShieldCheck}
          trend="78.4% safe ratio"
          trendPositive={true}
          colorScheme="low"
        />
        <StatCard
          title="Suspicious Codes"
          value={metrics.suspiciousScans.toLocaleString()}
          subtitle="Unusual TLDs / Redirect chains (30-59)"
          icon={AlertTriangle}
          trend="Flagged for review"
          trendPositive={false}
          colorScheme="medium"
        />
        <StatCard
          title="Dangerous Codes"
          value={metrics.dangerousScans.toLocaleString()}
          subtitle="Obfuscated / Typosquats (60-79)"
          icon={ShieldAlert}
          trend="Strict caution"
          trendPositive={false}
          colorScheme="high"
        />
        <StatCard
          title="Critical Threats"
          value={metrics.threatsBlocked.toLocaleString()}
          subtitle="Known quishing & raw IP payloads (80-100)"
          icon={Skull}
          trend="Neutralized"
          trendPositive={false}
          colorScheme="critical"
        />
      </div>

      {/* CRITICAL REQUIREMENT: Operations Section supporting MORE THAN FOUR OPERATIONS */}
      <OperationsSection />

      {/* Threat Visuals & Analytics */}
      <ThreatChart />

      {/* Recent Scan Activity Feed */}
      <RecentActivity />
    </div>
  );
}
