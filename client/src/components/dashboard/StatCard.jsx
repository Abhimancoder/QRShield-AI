import React from 'react';
import './StatCard.css';

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendPositive,
  colorScheme = 'cyan'
}) {
  return (
    <div className={`stat-card stat-${colorScheme}`}>
      <div className="stat-card-header">
        <span className="stat-title">{title}</span>
        {Icon && (
          <div className="stat-icon-box">
            <Icon size={20} />
          </div>
        )}
      </div>

      <div className="stat-value-box">
        <h3 className="stat-value">{value}</h3>
        {trend && (
          <span className={`stat-trend ${trendPositive ? 'trend-up' : 'trend-down'}`}>
            {trend}
          </span>
        )}
      </div>

      {subtitle && <p className="stat-subtitle">{subtitle}</p>}
    </div>
  );
}
