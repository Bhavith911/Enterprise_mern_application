import React from 'react';

export const StatCard = ({ title, value, icon: Icon, color = 'var(--primary)', subtitle }) => {
  return (
    <div className="glass-card stat-card">
      <div 
        className="stat-icon" 
        style={{ 
          background: `rgba(255,255,255,0.05)`, 
          color: color, 
          border: `1px solid rgba(255,255,255,0.08)` 
        }}
      >
        <Icon size={24} />
      </div>
      <div>
        <div className="stat-lbl">{title}</div>
        <div className="stat-val">{value}</div>
        {subtitle && (
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-emerald)', marginTop: '0.15rem' }}>
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
};
