import React, { useState, useEffect } from 'react';
import { Bell, RefreshCw, Menu } from 'lucide-react';
import { getAlerts } from '../../services/api';
import '../../styles/theme.css';

const Topbar = ({ title, onToggleSidebar }) => {
  const [time, setTime] = useState(new Date());
  const [alertsCount, setAlertsCount] = useState(0);
  const [apiConnected, setApiConnected] = useState(true);

  // ... (keeping useEffects unchanged internally, they are fine)
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchAlertsCount = async () => {
    try {
      const res = await getAlerts();
      const newAlerts = Array.isArray(res.data) ? res.data : [];
      setAlertsCount(newAlerts.length);
      setApiConnected(true);
    } catch (err) {
      setApiConnected(false);
    }
  };

  useEffect(() => {
    fetchAlertsCount();
    const alertTimer = setInterval(fetchAlertsCount, 30000);
    return () => clearInterval(alertTimer);
  }, []);

  const formatTime = (date) => date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  const formatDate = (date) => date.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <div style={{
      height: '56px',
      backgroundColor: 'var(--bg-secondary)',
      borderBottom: '1px solid var(--border-color)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      width: '100%',
      boxSizing: 'border-box'
    }}>
      {/* Left: Hamburger & Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button onClick={onToggleSidebar} style={{ background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}>
          <Menu size={24} />
        </button>
        <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
          {title}
        </h2>
      </div>

      {/* Center: Clock */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '0.5px' }}>
          {formatTime(time)}
        </span>
        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
          {formatDate(time)} • Bengaluru, Karnataka
        </span>
      </div>

      {/* Right: Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        
        {/* Refresh */}
        <button 
          onClick={() => window.location.reload()}
          style={{ 
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--text-secondary)', display: 'flex', alignItems: 'center'
          }}
          title="Refresh Dashboard"
        >
          <RefreshCw size={18} />
        </button>

        {/* Alerts */}
        <div id="topbar-bell-icon" style={{ position: 'relative', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
          <Bell size={20} color="var(--text-secondary)" />
          {alertsCount > 0 && (
            <span style={{
              position: 'absolute',
              top: '-6px',
              right: '-6px',
              backgroundColor: 'var(--critical-red)',
              color: '#fff',
              fontSize: '10px',
              fontWeight: 700,
              padding: '2px 5px',
              borderRadius: '10px',
              minWidth: '16px',
              textAlign: 'center'
            }}>
              {alertsCount}
            </span>
          )}
        </div>

        {/* Connection Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingLeft: '8px', borderLeft: '1px solid var(--border-color)' }}>
          <div style={{
            width: '8px', height: '8px', borderRadius: '50%',
            backgroundColor: apiConnected ? 'var(--success-green)' : 'var(--critical-red)',
            boxShadow: apiConnected ? '0 0 8px var(--success-green)' : 'none'
          }} />
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            {apiConnected ? 'Connected' : 'Offline'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default Topbar;
