import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Sidebar from './components/Layout/Sidebar';
import Topbar from './components/Layout/Topbar';
import NotificationDrawer from './components/NotificationDrawer';
import './styles/theme.css';
import { Toaster } from 'react-hot-toast';
import ErrorBoundary from './components/ErrorBoundary';

import LiveOps from './pages/LiveOps';
import Forecast from './pages/Forecast';
import Events from './pages/Events';
import Analytics from './pages/Analytics';
import CopView from './pages/CopView';
import DispatchLog from './pages/DispatchLog';

const PriorityQueue = () => <PlaceholderPage title="Priority Dispatch Queue" />;
const Settings = () => <PlaceholderPage title="Platform Settings" />;

const PlaceholderPage = ({ title }) => (
  <div style={{ padding: '30px', color: 'var(--text-secondary)' }}>
    <h3>{title}</h3>
    <p>This module is under construction.</p>
  </div>
);

const Layout = ({ children }) => {
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const validAlerts = Array.isArray(alerts) ? alerts : [];
  const criticalCount = validAlerts.filter(a => a?.type === 'critical').length;
  const criticalZones = validAlerts.filter(a => a?.type === 'critical').map(a => a.zone).join(', ');

  // Determine title based on route
  let title = "Dashboard";
  switch(location.pathname) {
    case '/': title = "Live Operations"; break;
    case '/queue': title = "Priority Queue"; break;
    case '/forecast': title = "Forecasting Engine"; break;
    case '/analytics': title = "Analytics Console"; break;
    case '/dispatch': title = "Dispatch Log"; break;
    case '/events': title = "Event Intelligence"; break;
    case '/cop': title = "Field Officer View"; break;
    case '/settings': title = "Settings"; break;
    default: title = "ParkSentinel";
  }

  // The Topbar gets the hook to open the drawer
  const TopbarWrapper = () => (
    <div style={{ position: 'fixed', top: 0, left: sidebarOpen ? '240px' : '40px', right: 0, zIndex: 90, transition: 'left 0.3s' }}>
      <div onClick={(e) => {
        if (e.clientX > window.innerWidth - 120 && e.clientY < 56) setDrawerOpen(true);
      }}>
        <Topbar title={title} onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
      <Sidebar isOpen={sidebarOpen} />
      <div style={{ flex: 1, marginLeft: sidebarOpen ? '240px' : '40px', paddingTop: '56px', position: 'relative', transition: 'margin-left 0.3s' }}>
        <TopbarWrapper />
        
        <main className="page-transition" key={location.pathname} style={{ minHeight: 'calc(100vh - 56px)' }}>
          <ErrorBoundary>
            {children}
          </ErrorBoundary>
        </main>

        {/* Persistent Bottom Notification Bar for CRITICAL alerts */}
        {criticalCount > 0 && (
          <div style={{
            position: 'fixed', bottom: 0, left: '240px', right: 0,
            backgroundColor: 'var(--critical-red)', color: '#fff',
            padding: '12px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            zIndex: 100, animation: 'pulse-red 2s infinite'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '18px' }}>⚠️</span>
              <span style={{ fontWeight: 700, fontSize: '14px' }}>
                {criticalCount} CRITICAL ZONES — {criticalZones}
              </span>
            </div>
            <button 
              onClick={() => setDrawerOpen(true)}
              style={{ padding: '6px 16px', backgroundColor: '#fff', color: 'var(--critical-red)', border: 'none', borderRadius: '4px', fontWeight: 700, cursor: 'pointer' }}
            >
              VIEW ALERTS
            </button>
          </div>
        )}

      </div>

      {/* Notification Drawer */}
      <NotificationDrawer 
        isOpen={drawerOpen} 
        onClose={() => setDrawerOpen(false)} 
        onAlertsChange={setAlerts}
      />
    </div>
  );
};

function App() {
  return (
    <Router>
      <Toaster position="top-right" toastOptions={{ 
        style: { background: '#141B2D', color: '#F1F5F9', border: '1px solid #1E2A42' }
      }} />
      <Layout>
        <Routes>
          <Route path="/" element={<LiveOps />} />
          <Route path="/queue" element={<PriorityQueue />} />
          <Route path="/forecast" element={<Forecast />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/dispatch" element={<DispatchLog />} />
          <Route path="/events" element={<Events />} />
          <Route path="/cop" element={<CopView />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
