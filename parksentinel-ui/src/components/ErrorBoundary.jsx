import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '40px', textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ backgroundColor: 'var(--bg-card)', padding: '40px', borderRadius: '12px', border: '1px solid var(--critical-red)', maxWidth: '400px' }}>
            <span style={{ fontSize: '48px', marginBottom: '16px', display: 'block' }}>⚠️</span>
            <h2 style={{ color: 'var(--text-primary)', margin: '0 0 16px 0' }}>System Offline</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>Cannot connect to ParkSentinel API or a critical interface error occurred.</p>
            <button 
              onClick={() => window.location.reload()} 
              style={{ padding: '12px 24px', backgroundColor: 'var(--critical-red)', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}
            >
              Retry Connection
            </button>
          </div>
        </div>
      );
    }

    return this.props.children; 
  }
}

export default ErrorBoundary;
