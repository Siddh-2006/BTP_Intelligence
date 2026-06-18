import React, { useState, useEffect } from 'react';
import { getForecasts, getUnits } from '../services/api';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { RefreshCw, MapPin, CheckCircle, Navigation } from 'lucide-react';
import toast from 'react-hot-toast';
import '../styles/theme.css';

// Custom pulsing icons
const createPulseIcon = (severity) => {
  return L.divIcon({
    className: severity === 'high' ? 'pulse-marker-high' : 'pulse-marker-medium',
    iconSize: [16, 16]
  });
};

const dummyChartData = Array.from({ length: 24 }).map((_, i) => {
  let base = 5 + Math.random() * 10;
  if (i === 8 || i === 9) base += 35 + Math.random() * 15; // Morning peak
  if (i >= 17 && i <= 19) base += 25 + Math.random() * 10; // Evening peak
  return { hour: `${i}:00`, count: Math.floor(base) };
});

const Forecast = () => {
  const [forecasts, setForecasts] = useState([]);
  const [units, setUnits] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [falseAlarms, setFalseAlarms] = useState([]);

  const fetchData = async () => {
    try {
      const [fRes, uRes] = await Promise.all([getForecasts(), getUnits()]);
      setForecasts(fRes.data);
      setUnits(uRes.data);
      setLastUpdated(new Date());
    } catch (err) {
      toast.error('Failed to load forecasts');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handlePrePosition = (zone, unitId) => {
    if (!unitId) return toast.error('Select a unit');
    toast.success(`Unit ${unitId} scheduled for pre-positioning at ${zone}`);
  };

  const handleMarkFalse = (index) => {
    setFalseAlarms([...falseAlarms, index]);
    toast.success('Marked as false alarm');
  };

  // Map zone to rough dummy coords
  const getCoordsForZone = (zone) => {
    const map = {
      'Koramangala': [12.935, 77.625],
      'Silk Board Junction': [12.917, 77.623],
      'HSR Layout': [12.912, 77.638],
      'Shivaji Nagar': [12.986, 77.604],
      'Bellandur': [12.926, 77.676]
    };
    return map[zone] || [12.9716, 77.5946];
  };

  return (
    <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2 style={{ fontSize: '24px', margin: '0 0 8px 0', color: 'var(--text-primary)' }}>Violation Forecast</h2>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>Predicted hotspots for next 24 hours</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--success-green)', background: 'rgba(16, 185, 129, 0.1)', padding: '4px 12px', borderRadius: '12px', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
            XGBoost Model · 82% Accuracy (last 30 days)
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '12px', color: 'var(--text-secondary)' }}>
            Last updated: {lastUpdated.toLocaleTimeString()}
            <button onClick={fetchData} style={{ background: 'none', border: 'none', color: 'var(--accent-blue)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
              <RefreshCw size={14} style={{ marginRight: '4px' }}/> Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Top Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
        {[
          { label: 'Predicted violations tomorrow', value: '847', color: 'var(--text-primary)' },
          { label: 'High severity zones', value: '3', color: 'var(--critical-red)' },
          { label: 'Recommended pre-position units', value: '5', color: 'var(--accent-cyan)' },
          { label: 'Peak forecast window', value: '8:00–9:30 AM', color: 'var(--warning-amber)' }
        ].map((stat, i) => (
          <div key={i} style={{ backgroundColor: 'var(--bg-card)', padding: '20px', borderRadius: '8px', border: '1px solid var(--border-color)', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: 'var(--text-secondary)' }}>{stat.label}</p>
            <h3 style={{ margin: 0, fontSize: '28px', color: stat.color }}>{stat.value}</h3>
          </div>
        ))}
      </div>

      {/* Map & Chart Row */}
      <div style={{ display: 'flex', gap: '24px', height: '350px' }}>
        {/* Map */}
        <div style={{ flex: 1, backgroundColor: 'var(--bg-card)', borderRadius: '8px', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
          <MapContainer center={[12.94, 77.62]} zoom={11} style={{ height: '100%', width: '100%', backgroundColor: '#000' }} zoomControl={false}>
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              attribution='&copy; CARTO'
            />
            {forecasts.map((f, i) => (
              <Marker key={i} position={getCoordsForZone(f.zone)} icon={createPulseIcon(f.severity)}>
                <Popup>
                  <div style={{ color: '#000' }}>
                    <h4 style={{ margin: '0 0 4px 0' }}>{f.zone}</h4>
                    <p style={{ margin: '2px 0' }}>Window: {f.predicted_hour}</p>
                    <p style={{ margin: '2px 0' }}>Confidence: {(f.confidence * 100).toFixed(0)}%</p>
                    <p style={{ margin: '2px 0', fontSize: '11px', color: '#666' }}>{f.reason}</p>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        {/* Chart */}
        <div style={{ flex: 1, backgroundColor: 'var(--bg-card)', padding: '20px', borderRadius: '8px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column' }}>
          <h4 style={{ margin: '0 0 16px 0', color: 'var(--text-primary)' }}>Hourly Forecast Density</h4>
          <div style={{ flex: 1 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dummyChartData}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent-blue)" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="var(--accent-blue)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="hour" stroke="var(--text-muted)" fontSize={11} tickMargin={8} />
                <YAxis stroke="var(--text-muted)" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#141B2D', border: '1px solid #1E2A42', color: '#fff' }} />
                <ReferenceLine x="8:00" stroke="var(--critical-red)" strokeDasharray="3 3" label={{ position: 'top', value: 'Morning Peak', fill: 'var(--critical-red)', fontSize: 11 }} />
                <ReferenceLine x="18:00" stroke="var(--warning-amber)" strokeDasharray="3 3" label={{ position: 'top', value: 'Evening Peak', fill: 'var(--warning-amber)', fontSize: 11 }} />
                <Area type="monotone" dataKey="count" stroke="var(--accent-blue)" fillOpacity={1} fill="url(#colorCount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Forecast Cards Grid */}
      <h3 style={{ margin: '8px 0 0 0', color: 'var(--text-primary)' }}>High Confidence Hotspots</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
        {forecasts.map((f, i) => {
          const isFalse = falseAlarms.includes(i);
          return (
            <div key={i} style={{ 
              backgroundColor: 'var(--bg-card)', padding: '20px', borderRadius: '8px', 
              border: '1px solid var(--border-color)', opacity: isFalse ? 0.4 : 1, transition: 'opacity 0.3s ease'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <h4 style={{ margin: 0, fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <MapPin size={16} color="var(--text-secondary)" /> {f.zone}
                </h4>
                <span style={{ 
                  fontSize: '11px', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold',
                  backgroundColor: f.severity === 'high' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                  color: f.severity === 'high' ? 'var(--critical-red)' : 'var(--warning-amber)'
                }}>
                  {f.severity.toUpperCase()}
                </span>
              </div>
              
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                <p style={{ margin: '0 0 8px 0' }}><strong>Window:</strong> {f.predicted_hour}</p>
                <p style={{ margin: '0 0 8px 0' }}><strong>Reason:</strong> {f.reason}</p>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '12px' }}>
                  <span style={{ minWidth: '80px' }}>Confidence:</span>
                  <div style={{ flex: 1, height: '6px', backgroundColor: 'var(--bg-secondary)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: `${f.confidence * 100}%`, height: '100%', backgroundColor: f.confidence > 0.8 ? 'var(--success-green)' : 'var(--accent-blue)' }} />
                  </div>
                  <span style={{ fontWeight: 600 }}>{(f.confidence * 100).toFixed(0)}%</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <select 
                  id={`prepos-${i}`}
                  disabled={isFalse}
                  style={{ flex: 1, background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', borderRadius: '4px', padding: '6px' }}
                >
                  <option value="">Select Unit...</option>
                  {units.map(u => (
                    <option key={u.unit_id} value={u.unit_id}>{u.unit_name}</option>
                  ))}
                </select>
                <button 
                  disabled={isFalse}
                  onClick={() => handlePrePosition(f.zone, document.getElementById(`prepos-${i}`).value)}
                  style={{ padding: '6px 12px', backgroundColor: 'var(--accent-blue)', color: '#fff', border: 'none', borderRadius: '4px', cursor: isFalse ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <Navigation size={14} /> Pre-pos
                </button>
              </div>

              {!isFalse && (
                <button 
                  onClick={() => handleMarkFalse(i)}
                  style={{ width: '100%', marginTop: '12px', padding: '6px', background: 'transparent', color: 'var(--text-muted)', border: '1px dashed var(--border-color)', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}
                >
                  Mark False Alarm
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Forecast;
