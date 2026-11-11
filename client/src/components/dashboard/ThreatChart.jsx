import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Doughnut, Line } from 'react-chartjs-2';
import { threatDistribution, scanTrends } from '../../data/sampleData.js';
import './ThreatChart.css';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function ThreatChart() {
  // Doughnut Chart Data (Threat Distribution)
  const doughnutData = {
    labels: threatDistribution.labels,
    datasets: [
      {
        data: threatDistribution.data,
        backgroundColor: threatDistribution.colors,
        borderColor: '#16203b',
        borderWidth: 3,
        hoverOffset: 6
      }
    ]
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#94a3b8',
          font: { family: 'Inter', size: 11 },
          padding: 14,
          usePointStyle: true,
          pointStyle: 'circle'
        }
      },
      tooltip: {
        backgroundColor: '#0e1730',
        borderColor: '#223154',
        borderWidth: 1,
        titleColor: '#f8f9fa',
        bodyColor: '#8ecae6',
        padding: 10,
        boxPadding: 4
      }
    },
    cutout: '72%'
  };

  // Line Chart Data (Weekly Telemetry Trends)
  const lineData = {
    labels: scanTrends.labels,
    datasets: [
      {
        label: 'Total Scans',
        data: scanTrends.scans,
        borderColor: '#00b4d8',
        backgroundColor: 'rgba(0, 180, 216, 0.1)',
        tension: 0.35,
        fill: true,
        pointBackgroundColor: '#00b4d8',
        pointRadius: 4
      },
      {
        label: 'Threats Intercepted',
        data: scanTrends.threats,
        borderColor: '#e63946',
        backgroundColor: 'rgba(230, 57, 70, 0.1)',
        tension: 0.35,
        fill: true,
        pointBackgroundColor: '#e63946',
        pointRadius: 4
      }
    ]
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        grid: { color: 'rgba(34, 49, 84, 0.4)' },
        ticks: { color: '#64748b', font: { family: 'Inter', size: 11 } }
      },
      y: {
        grid: { color: 'rgba(34, 49, 84, 0.4)' },
        ticks: { color: '#64748b', font: { family: 'Inter', size: 11 } }
      }
    },
    plugins: {
      legend: {
        position: 'top',
        align: 'end',
        labels: {
          color: '#94a3b8',
          font: { family: 'Inter', size: 11 },
          usePointStyle: true,
          pointStyle: 'circle'
        }
      },
      tooltip: {
        backgroundColor: '#0e1730',
        borderColor: '#223154',
        borderWidth: 1,
        titleColor: '#f8f9fa',
        bodyColor: '#8ecae6',
        padding: 10
      }
    }
  };

  return (
    <div className="threat-charts-container">
      {/* 7-Day Trend Chart */}
      <div className="chart-card chart-line-card">
        <div className="chart-header">
          <div className="chart-title-box">
            <h4>7-Day Threat Telemetry</h4>
            <span className="chart-subtitle">Daily QR scans compared with detected quishing attacks</span>
          </div>
          <span className="badge badge-low">Live Sync</span>
        </div>
        <div className="chart-wrapper">
          <Line data={lineData} options={lineOptions} />
        </div>
      </div>

      {/* Doughnut Distribution Chart */}
      <div className="chart-card chart-doughnut-card">
        <div className="chart-header">
          <div className="chart-title-box">
            <h4>Risk Classification Ratio</h4>
            <span className="chart-subtitle">Breakdown by heuristic risk score</span>
          </div>
        </div>
        <div className="chart-wrapper doughnut-wrapper">
          <Doughnut data={doughnutData} options={doughnutOptions} />
          <div className="doughnut-center-stat">
            <span className="stat-big">1,428</span>
            <span className="stat-small">Total Evaluated</span>
          </div>
        </div>
      </div>
    </div>
  );
}
