import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Map, 
  List, 
  TrendingUp, 
  BarChart2, 
  ClipboardList, 
  Calendar, 
  User, 
  Settings,
  Shield
} from 'lucide-react';
import '../../styles/theme.css';

const Sidebar = ({ isOpen = true }) => {
  const navItems = [
    { name: 'Live Ops', path: '/', icon: Map },
    { name: 'Priority Queue', path: '/queue', icon: List },
    { name: 'Forecast', path: '/forecast', icon: TrendingUp },
    { name: 'Analytics', path: '/analytics', icon: BarChart2 },
    { name: 'Dispatch Log', path: '/dispatch', icon: ClipboardList },
    { name: 'Events', path: '/events', icon: Calendar },
    { name: 'Field Cop View', path: '/cop', icon: User },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <div style={{
      width: isOpen ? '240px' : '40px',
      height: '100vh',
      backgroundColor: 'var(--bg-secondary)',
      borderRight: '1px solid var(--border-color)',
      display: 'flex',
      flexDirection: 'column',
      position: 'fixed',
      left: 0,
      top: 0,
      zIndex: 100,
      transition: 'width 0.3s',
      overflowX: 'hidden'
    }}>
      {/* Header / Logo */}
      <div style={{ padding: '24px 10px', borderBottom: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
          <Shield color="var(--accent-cyan)" size={28} />
          <h1 style={{ 
            fontSize: '20px', 
            fontWeight: 700, 
            margin: 0,
            background: 'linear-gradient(90deg, var(--accent-blue), var(--accent-cyan))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            ParkSentinel
          </h1>
        </div>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0, fontWeight: 500 }}>
          BTP Intelligence Platform
        </p>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: '20px 0', overflowY: 'auto' }}>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 20px',
                textDecoration: 'none',
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                backgroundColor: isActive ? 'rgba(37, 99, 235, 0.1)' : 'transparent',
                borderLeft: isActive ? '3px solid var(--accent-blue)' : '3px solid transparent',
                fontWeight: isActive ? 600 : 500,
                transition: 'all 0.2s ease'
              })}
            >
              <Icon size={18} color={/* isActive handled via css variables in real app but inline it is tricky, we leave it inherit */ 'inherit'} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer / User badge */}
      <div style={{ padding: '20px', borderTop: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
          <div style={{
            width: '36px', height: '36px', borderRadius: '50%',
            backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <User size={18} color="var(--accent-blue)" />
          </div>
          <div>
            <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Supt. Sharma</p>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>Control Room</p>
          </div>
        </div>
        <p style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center', margin: 0 }}>
          v1.0 · Bengaluru Traffic Police
        </p>
      </div>
    </div>
  );
};

export default Sidebar;
