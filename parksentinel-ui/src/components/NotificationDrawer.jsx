import React, { useState, useEffect } from 'react';
import { AlertTriangle, Clock, TrendingUp, Calendar, X, ShieldCheck } from 'lucide-react';
import { getAlerts, ackAlert } from '../services/api';
import toast from 'react-hot-toast';

const NotificationDrawer = ({ isOpen, onClose, onAlertsChange }) => {
  const [alerts, setAlerts] = useState([]);
  
  const fetchAlerts = async (silent = true) => {
    try {
      const res = await getAlerts();
      const newAlerts = Array.isArray(res.data) ? res.data : [];
      
      // If we want to check for completely new alerts to show toast
      if (alerts.length > 0 && newAlerts.length > alerts.length && !silent) {
        const diff = newAlerts.filter(na => !alerts.find(a => a._id === na._id));
        diff.forEach(newAlert => {
          if (newAlert.type === 'critical') toast.error(newAlert.message, { style: { border: '1px solid #EF4444' } });
          else if (newAlert.type === 'warning') toast(newAlert.message, { icon: '⚠️', style: { border: '1px solid #F59E0B' } });
          else toast(newAlert.message);
        });
      }
      
      setAlerts(newAlerts);
      if (onAlertsChange) onAlertsChange(newAlerts);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAlerts(true);
    const interval = setInterval(() => fetchAlerts(false), 20000);
    return () => clearInterval(interval);
  }, [alerts.length]); // dependency to allow diff check

  const handleAck = async (id) => {
    try {
      await ackAlert(id);
      setAlerts(alerts.filter(a => a._id !== id));
      if (onAlertsChange) onAlertsChange(alerts.filter(a => a._id !== id));
    } catch (err) {
      toast.error('Failed to acknowledge alert');
    }
  };

  return (
    <div style={{
      position: 'fixed', top: 0, right: isOpen ? 0 : '-400px', bottom: 0, width: '400px',
      backgroundColor: 'var(--bg-card)', borderLeft: '1px solid var(--border-color)',
      boxShadow: '-4px 0 20px rgba(0,0,0,0.5)', transition: 'right 0.3s ease', zIndex: 1000,
      display: 'flex', flexDirection: 'column'
    }}>
      {/* Header */}
      <div style={{ padding: '20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ margin: 0, fontSize: '18px', color: 'var(--text-primary)' }}>Alerts & Notifications</h3>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
          <X size={24} />
        </button>
      </div>

      <div style={{ padding: '10px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'flex-end' }}>
        <button style={{ background: 'none', border: 'none', color: 'var(--accent-blue)', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
          Mark all read
        </button>
      </div>

      {/* List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {alerts.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '40px' }}>
            <ShieldCheck size={48} style={{ margin: '0 auto 16px auto', color: 'var(--success-green)', opacity: 0.5 }} />
            <p>All clear. No active alerts.</p>
          </div>
        ) : (
          alerts.map(a => {
            let icon, border, bgColor;
            if (a.type === 'critical') {
              icon = <AlertTriangle color="var(--critical-red)" size={20} />;
              border = 'var(--critical-red)'; bgColor = 'rgba(239, 68, 68, 0.05)';
            } else if (a.type === 'warning') {
              icon = <Clock color="var(--warning-amber)" size={20} />;
              border = 'var(--warning-amber)'; bgColor = 'rgba(245, 158, 11, 0.05)';
            } else if (a.type === 'forecast') {
              icon = <TrendingUp color="var(--accent-blue)" size={20} />;
              border = 'var(--accent-blue)'; bgColor = 'rgba(37, 99, 235, 0.05)';
            } else {
              icon = <Calendar color="#8B5CF6" size={20} />;
              border = '#8B5CF6'; bgColor = 'rgba(139, 92, 246, 0.05)';
            }

            return (
              <div key={a._id} style={{ 
                backgroundColor: bgColor, padding: '16px', borderRadius: '8px', 
                borderLeft: `4px solid ${border}`, borderRight: '1px solid var(--border-color)', 
                borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' 
              }}>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <div style={{ paddingTop: '2px' }}>{icon}</div>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: '0 0 4px 0', fontSize: '14px', color: 'var(--text-primary)', fontWeight: 600 }}>
                      {a.zone}
                    </p>
                    <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
                      {a.message}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {new Date(a.created_at).toLocaleTimeString()}
                      </span>
                      {a.type === 'critical' && (
                        <button onClick={() => handleAck(a._id)} style={{ padding: '4px 12px', backgroundColor: 'var(--critical-red)', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '11px', fontWeight: 600 }}>
                          Acknowledge
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default NotificationDrawer;
