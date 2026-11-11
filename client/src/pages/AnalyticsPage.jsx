import React, { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  PieChart,
  Calendar,
  Download,
  Filter,
  ShieldCheck,
  ShieldAlert,
  Zap,
  Radio,
  FileSpreadsheet
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale,
  Filler
} from 'chart.js';
import { Bar, Doughnut, Line, PolarArea } from 'react-chartjs-2';
import ThreatChart from '../components/dashboard/ThreatChart.jsx';
import './PageStyles.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale,
  Filler
);

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState('7d');

  // Payload type breakdown
  const payloadData = {
    labels: ['Web URLs (HTTPS)', 'Unencrypted URLs (HTTP)', 'Plain Text', 'WiFi Configs', 'vCard / Contacts'],
    datasets: [
      {
        label: 'Scans by Payload Type',
        data: timeRange === '7d' ? [1020, 214, 110, 64, 20] :
              timeRange === '30d' ? [4280, 890, 420, 240, 95] : [12900, 2600, 1250, 780, 310],
        backgroundColor: [
          '#00f5d4',
          '#f4a261',
          '#00b4d8',
          '#8ecae6',
          '#64748b'
        ],
        borderRadius: 6
      }
    ]
  };

  const payloadOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0e1730',
        borderColor: '#223154',
        borderWidth: 1,
        titleColor: '#f8f9fa',
        bodyColor: '#8ecae6'
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(34, 49, 84, 0.4)' },
        ticks: { color: '#94a3b8', font: { family: 'Inter', size: 11 } }
      },
      y: {
        grid: { color: 'rgba(34, 49, 84, 0.4)' },
        ticks: { color: '#94a3b8', font: { family: 'Inter', size: 11 } }
      }
    }
  };

  // Quishing Attack Vectors (Polar Chart)
  const vectorData = {
    labels: [
      'Deceptive Brand Typo',
      'Raw IP Hosts',
      'High-Abuse TLDs',
      'Obfuscated Shorteners',
      'Executable Droppers',
      'Lure Parameters'
    ],
    datasets: [
      {
        data: [42, 28, 35, 24, 14, 30],
        backgroundColor: [
          'rgba(230, 57, 70, 0.75)',
          'rgba(231, 111, 81, 0.75)',
          'rgba(244, 162, 97, 0.75)',
          'rgba(0, 180, 216, 0.75)',
          'rgba(230, 57, 70, 0.9)',
          'rgba(0, 245, 212, 0.75)'
        ],
        borderColor: '#16203b',
        borderWidth: 2
      }
    ]
  };

  const vectorOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#94a3b8',
          font: { family: 'Inter', size: 10 },
          usePointStyle: true
        }
      }
    },
    scales: {
      r: {
        grid: { color: 'rgba(34, 49, 84, 0.5)' },
        ticks: { display: false }
      }
    }
  };

  const exportTelemetryCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8," +
      "Timestamp,TotalScans,SafeScans,SuspiciousScans,DangerousScans,CriticalThreats\n" +
      "2025-11-05,145,115,18,8,4\n" +
      "2025-11-06,192,150,24,12,6\n" +
      "2025-11-07,230,175,31,16,8\n" +
      "2025-11-08,280,210,38,20,12\n" +
      "2025-11-09,215,168,26,14,7\n" +
      "2025-11-10,178,142,21,10,5\n" +
      "2025-11-11,188,140,26,14,8\n";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `QRShield_Telemetry_${timeRange}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <span className="badge badge-low">Phase 7 Threat Analytics Active</span>
          <h2 className="page-title">Threat Telemetry & Security Analytics</h2>
          <p className="page-subtitle">
            Visualizing threat distribution patterns, quishing velocity metrics, and payload category classifications.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div className="mode-toggle">
            <button className={`toggle-btn ${timeRange === '7d' ? 'active' : ''}`} onClick={() => setTimeRange('7d')}>
              7 Days
            </button>
            <button className={`toggle-btn ${timeRange === '30d' ? 'active' : ''}`} onClick={() => setTimeRange('30d')}>
              30 Days
            </button>
            <button className={`toggle-btn ${timeRange === '90d' ? 'active' : ''}`} onClick={() => setTimeRange('90d')}>
              90 Days
            </button>
          </div>

          <button className="btn-secondary" onClick={exportTelemetryCSV}>
            <Download size={14} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Core Telemetry Cards */}
      <div className="scenarios-grid">
        <div className="scenario-item">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Zap size={18} color="#00f5d4" />
            <strong>Scan Velocity</strong>
          </div>
          <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff' }}>
            {timeRange === '7d' ? '204 / Day' : timeRange === '30d' ? '188 / Day' : '196 / Day'}
          </span>
          <p>Average daily QR code evaluations across all monitored channels.</p>
        </div>

        <div className="scenario-item">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldAlert size={18} color="#e63946" />
            <strong>Quishing Block Ratio</strong>
          </div>
          <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff' }}>21.6% Intercepted</span>
          <p>Codes flagged in High (60–79) or Critical (80–100) risk tiers.</p>
        </div>

        <div className="scenario-item">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Radio size={18} color="#00b4d8" />
            <strong>False Positive Rate</strong>
          </div>
          <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff' }}>&lt; 0.6%</span>
          <p>Deterministic checks minimize disruption to legitimate user traffic.</p>
        </div>
      </div>

      {/* 7-Day & Doughnut Visuals */}
      <ThreatChart />

      {/* Grid: Bar Chart & Polar Attack Vector Chart */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '20px' }}>
        {/* Payload Classification Bar Chart */}
        <div className="card">
          <div className="card-header-row">
            <div>
              <h4>Payload Protocol Classification</h4>
              <span className="section-note">Comparison of payload protocols observed in incoming scans</span>
            </div>
            <span className="badge badge-low">{timeRange.toUpperCase()} Filter</span>
          </div>
          <div style={{ height: '260px', marginTop: '14px' }}>
            <Bar data={payloadData} options={payloadOptions} />
          </div>
        </div>

        {/* Quishing Attack Vector Breakdown Polar Chart */}
        <div className="card">
          <div className="card-header-row">
            <div>
              <h4>Observed Quishing Attack Vectors</h4>
              <span className="section-note">Distribution of detected threat vectors across recent incidents</span>
            </div>
            <span className="badge badge-high">Threat Radar</span>
          </div>
          <div style={{ height: '260px', marginTop: '14px' }}>
            <PolarArea data={vectorData} options={vectorOptions} />
          </div>
        </div>
      </div>
    </div>
  );
}
