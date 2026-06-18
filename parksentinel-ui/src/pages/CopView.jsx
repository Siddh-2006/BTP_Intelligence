import React, { useState, useEffect } from 'react';
import { 
  MapContainer, TileLayer, Marker 
} from 'react-leaflet';
import L from 'leaflet';
import { BarChart, Bar, ResponsiveContainer, XAxis, Tooltip, Cell } from 'recharts';
import { 
  ShieldAlert, CheckCircle, Navigation, MapPin, Camera, 
  Car, Bike, Truck, Activity, ClipboardList, Clock, Info
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

// Custom icons
const createPulseIcon = () => {
  return L.divIcon({
    className: 'pulse-marker-high',
    iconSize: [20, 20]
  });
};

const dummyChartData = [
  { day: 'M', count: 12 }, { day: 'T', count: 18 }, { day: 'W', count: 24 },
  { day: 'T', count: 10 }, { day: 'F', count: 32 }, { day: 'S', count: 15 }, { day: 'S', count: 5 }
];

const CopView = () => {
  const [activeTab, setActiveTab] = useState('Assignment');
  const [isDeployed, setIsDeployed] = useState(true);
  const [newDispatch, setNewDispatch] = useState(true);
  const [timeDeployed, setTimeDeployed] = useState(14); // mins

  // Violation form state
  const [vehicleType, setVehicleType] = useState('');
  const [violationType, setViolationType] = useState('NO PARK');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [isJunction, setIsJunction] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      if(isDeployed) setTimeDeployed(prev => prev + 1);
    }, 60000);
    return () => clearInterval(timer);
  }, [isDeployed]);

  const handleClearZone = () => {
    setIsDeployed(false);
    setNewDispatch(false);
    toast.success('Zone marked as cleared. Great job!');
  };

  const handleBackup = () => {
    toast('Backup requested! Control room notified.', { icon: '⚠️' });
  };

  const submitViolation = async (e) => {
    e.preventDefault();
    if (!vehicleType || !vehicleNumber) return toast.error('Vehicle type and number are required');
    
    try {
      const dummyPayload = {
        violation_id: `VIO-COP-${Date.now()}`,
        latitude: 12.9352, longitude: 77.6245,
        location: 'Current GPS Location',
        junction_name: isJunction ? 'Nearest Junction' : 'Mid-block',
        created_d: new Date(),
        vehicle_type: vehicleType,
        vehicle_number: vehicleNumber,
        violation_1: violationType,
        police_station: 'Koramangala', // Assuming cop is stationed here
        cis_score: 0.65,
        offence_code: 'COP-APP-001'
      };
      
      await api.post('/violations', dummyPayload);
      toast.success('Violation successfully logged!');
      
      // Reset form
      setVehicleType(''); setVehicleNumber(''); setIsJunction(false);
    } catch (err) {
      toast.error('Failed to log violation. Check connection.');
    }
  };

  return (
    <div style={{ 
      width: '100%', display: 'flex', justifyContent: 'center', 
      backgroundColor: 'var(--bg-primary)', padding: '20px 0' 
    }}>
      {/* Mobile Container Container */}
      <div style={{ 
        width: '100%', maxWidth: '420px', height: '800px', 
        backgroundColor: 'var(--bg-secondary)', borderRadius: '24px', 
        border: '8px solid var(--bg-card)', boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
        display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden'
      }}>
        
        {/* Header */}
        <div style={{ padding: '20px', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-card)', zIndex: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '16px', margin: 0, background: 'linear-gradient(90deg, var(--accent-blue), var(--accent-cyan))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              ParkSentinel Field
            </h2>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--success-green)' }} />
          </div>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: 'var(--text-primary)', fontWeight: 600 }}>Constable Ravi Kumar</p>
          <p style={{ margin: 0, fontSize: '11px', color: 'var(--text-muted)' }}>Badge: BTP-8442 · Alpha-1</p>
        </div>

        {/* Dispatch Banner */}
        {newDispatch && isDeployed && (
          <div style={{ 
            backgroundColor: 'var(--critical-red)', padding: '12px 20px', 
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            animation: 'pulse-red 2s infinite', color: '#fff'
          }}>
            <div>
              <p style={{ margin: 0, fontSize: '11px', fontWeight: 700 }}>NEW DISPATCH</p>
              <p style={{ margin: 0, fontSize: '13px' }}>Proceed to Koramangala Zone 3</p>
            </div>
            <button onClick={() => setNewDispatch(false)} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: '#fff', padding: '6px 10px', borderRadius: '4px', fontSize: '11px', cursor: 'pointer' }}>
              VIEW
            </button>
          </div>
        )}

        {/* Scrollable Content Area */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px', paddingBottom: '80px' }}>
          
          {/* ─── TAB: ASSIGNMENT ─────────────────────────────── */}
          {activeTab === 'Assignment' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {isDeployed ? (
                <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--critical-red)', overflow: 'hidden' }}>
                  <div style={{ padding: '20px', borderBottom: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                      <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--critical-red)', animation: 'pulse-red 1.5s infinite' }} />
                      <span style={{ fontSize: '12px', color: 'var(--critical-red)', fontWeight: 700, letterSpacing: '0.5px' }}>ACTIVE DEPLOYMENT</span>
                    </div>
                    <h2 style={{ margin: '0 0 8px 0', fontSize: '24px', color: 'var(--text-primary)' }}>Koramangala 4th Block</h2>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', padding: '12px', backgroundColor: 'var(--bg-secondary)', borderRadius: '8px' }}>
                      <div>
                        <p style={{ margin: 0, fontSize: '11px', color: 'var(--text-muted)' }}>Deployed Time</p>
                        <p style={{ margin: 0, fontSize: '14px', fontWeight: 600, color: 'var(--warning-amber)' }}>{timeDeployed} min ago</p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ margin: 0, fontSize: '11px', color: 'var(--text-muted)' }}>CIS at Dispatch</p>
                        <p style={{ margin: 0, fontSize: '14px', fontWeight: 600, color: 'var(--critical-red)' }}>0.87</p>
                      </div>
                    </div>
                  </div>

                  {/* Mobile Map Thumbnail */}
                  <div style={{ height: '140px', width: '100%', backgroundColor: '#000' }}>
                    <MapContainer center={[12.935, 77.625]} zoom={15} style={{ height: '100%', width: '100%' }} zoomControl={false} dragging={false}>
                      <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
                      <Marker position={[12.935, 77.625]} icon={createPulseIcon()} />
                    </MapContainer>
                  </div>

                  <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <button onClick={handleClearZone} style={{ width: '100%', padding: '16px', backgroundColor: 'var(--success-green)', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '15px', fontWeight: 700, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                      <CheckCircle size={20} /> MARK ZONE CLEARED
                    </button>
                    <button onClick={handleBackup} style={{ width: '100%', padding: '12px', backgroundColor: 'transparent', color: 'var(--warning-amber)', border: '1px solid var(--warning-amber)', borderRadius: '8px', fontSize: '13px', fontWeight: 600 }}>
                      REQUEST BACKUP
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ backgroundColor: 'var(--bg-card)', padding: '30px 20px', borderRadius: '12px', border: '1px solid var(--success-green)', textAlign: 'center' }}>
                  <div style={{ width: '16px', height: '16px', borderRadius: '50%', backgroundColor: 'var(--success-green)', margin: '0 auto 16px auto', boxShadow: '0 0 10px var(--success-green)' }} />
                  <h3 style={{ margin: '0 0 8px 0', color: 'var(--success-green)' }}>AVAILABLE FOR DISPATCH</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '14px', margin: 0 }}>Waiting for control room assignment...</p>
                </div>
              )}

              {/* Recent History */}
              <div>
                <h4 style={{ margin: '0 0 12px 0', fontSize: '14px', color: 'var(--text-muted)' }}>Recent Assignments</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {[
                    { zone: 'Sony World Junction', dur: '45m', time: '10:15 AM' },
                    { zone: 'Madiwala Check Post', dur: '1h 10m', time: '08:30 AM' },
                  ].map((r, i) => (
                    <div key={i} style={{ backgroundColor: 'var(--bg-card)', padding: '16px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <p style={{ margin: '0 0 4px 0', fontSize: '14px', fontWeight: 600 }}>{r.zone}</p>
                        <p style={{ margin: 0, fontSize: '11px', color: 'var(--text-muted)' }}>Cleared at {r.time}</p>
                      </div>
                      <span style={{ fontSize: '11px', padding: '4px 8px', backgroundColor: 'var(--bg-secondary)', borderRadius: '4px' }}>{r.dur}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* ─── TAB: LOG VIOLATION ──────────────────────────── */}
          {activeTab === 'Log' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '20px' }}>Log Violation</h3>
              
              <form onSubmit={submitViolation} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                {/* Location */}
                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px', display: 'block' }}>LOCATION</label>
                  <button type="button" style={{ width: '100%', padding: '14px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '14px', fontWeight: 600 }}>
                    <MapPin size={18} /> Use Current GPS Location
                  </button>
                </div>

                {/* Vehicle Type */}
                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px', display: 'block' }}>VEHICLE TYPE</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                    {[
                      { id: 'CAR', icon: Car }, { id: 'SCOOTER', icon: Bike }, { id: 'TANKER', icon: Truck },
                      { id: 'PASSENGER', icon: Info }, { id: 'MAXI-CAB', icon: Car }
                    ].map(v => (
                      <div 
                        key={v.id} 
                        onClick={() => setVehicleType(v.id)}
                        style={{ 
                          backgroundColor: vehicleType === v.id ? 'var(--accent-blue)' : 'var(--bg-card)',
                          color: vehicleType === v.id ? '#fff' : 'var(--text-secondary)',
                          border: `1px solid ${vehicleType === v.id ? 'var(--accent-blue)' : 'var(--border-color)'}`,
                          borderRadius: '8px', padding: '12px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', cursor: 'pointer'
                        }}
                      >
                        <v.icon size={20} />
                        <span style={{ fontSize: '10px', fontWeight: 600 }}>{v.id}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Violation Type */}
                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px', display: 'block' }}>OFFENCE</label>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    {['NO PARK', 'WRONG'].map(t => (
                      <button 
                        key={t} type="button" onClick={() => setViolationType(t)}
                        style={{ flex: 1, padding: '12px', borderRadius: '8px', fontWeight: 600,
                          backgroundColor: violationType === t ? 'var(--warning-amber)' : 'var(--bg-card)',
                          color: violationType === t ? '#fff' : 'var(--text-secondary)',
                          border: `1px solid ${violationType === t ? 'var(--warning-amber)' : 'var(--border-color)'}`
                        }}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Details */}
                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px', display: 'block' }}>VEHICLE NUMBER</label>
                  <input 
                    type="text" placeholder="KA-01-XX-0000" 
                    value={vehicleNumber} onChange={e => setVehicleNumber(e.target.value.toUpperCase())}
                    style={{ width: '100%', padding: '14px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)', fontSize: '16px', textTransform: 'uppercase' }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', backgroundColor: 'var(--bg-card)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <span style={{ fontSize: '14px', color: 'var(--text-primary)' }}>Near Junction?</span>
                  <div onClick={() => setIsJunction(!isJunction)} style={{ width: '44px', height: '24px', backgroundColor: isJunction ? 'var(--accent-blue)' : 'var(--bg-secondary)', borderRadius: '12px', position: 'relative', cursor: 'pointer', transition: '0.2s' }}>
                    <div style={{ width: '18px', height: '18px', backgroundColor: '#fff', borderRadius: '50%', position: 'absolute', top: '3px', left: isJunction ? '23px' : '3px', transition: '0.2s' }} />
                  </div>
                </div>

                {/* Photo */}
                <button type="button" style={{ width: '100%', padding: '24px', backgroundColor: 'var(--bg-card)', border: '1px dashed var(--border-color)', borderRadius: '8px', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                  <Camera size={24} />
                  <span style={{ fontSize: '12px' }}>Tap to capture evidence (optional)</span>
                </button>

                <button type="submit" style={{ width: '100%', padding: '16px', backgroundColor: 'var(--accent-blue)', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '15px', fontWeight: 700, marginTop: '10px' }}>
                  SUBMIT VIOLATION
                </button>

              </form>
            </div>
          )}

          {/* ─── TAB: STATS ────────────────────────────────────── */}
          {activeTab === 'Stats' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <h3 style={{ margin: 0, fontSize: '20px' }}>My Performance</h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div style={{ backgroundColor: 'var(--bg-card)', padding: '16px', borderRadius: '8px' }}>
                  <p style={{ margin: '0 0 4px 0', fontSize: '11px', color: 'var(--text-muted)' }}>Cleared Today</p>
                  <p style={{ margin: 0, fontSize: '24px', fontWeight: 700, color: 'var(--success-green)' }}>24</p>
                </div>
                <div style={{ backgroundColor: 'var(--bg-card)', padding: '16px', borderRadius: '8px' }}>
                  <p style={{ margin: '0 0 4px 0', fontSize: '11px', color: 'var(--text-muted)' }}>Zones Covered</p>
                  <p style={{ margin: 0, fontSize: '24px', fontWeight: 700, color: 'var(--accent-cyan)' }}>3</p>
                </div>
                <div style={{ backgroundColor: 'var(--bg-card)', padding: '16px', borderRadius: '8px' }}>
                  <p style={{ margin: '0 0 4px 0', fontSize: '11px', color: 'var(--text-muted)' }}>Active Hours</p>
                  <p style={{ margin: 0, fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)' }}>5.2h</p>
                </div>
                <div style={{ backgroundColor: 'var(--bg-card)', padding: '16px', borderRadius: '8px' }}>
                  <p style={{ margin: '0 0 4px 0', fontSize: '11px', color: 'var(--text-muted)' }}>Avg Response</p>
                  <p style={{ margin: 0, fontSize: '24px', fontWeight: 700, color: 'var(--warning-amber)' }}>8m</p>
                </div>
              </div>

              <div style={{ backgroundColor: 'var(--bg-card)', padding: '20px', borderRadius: '8px' }}>
                <h4 style={{ margin: '0 0 16px 0', fontSize: '13px', color: 'var(--text-muted)' }}>Weekly Clears</h4>
                <div style={{ height: '120px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dummyChartData}>
                      <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={10} axisLine={false} tickLine={false} />
                      <Tooltip cursor={{fill: 'var(--bg-secondary)'}} contentStyle={{ backgroundColor: '#141B2D', border: 'none', color: '#fff' }} />
                      <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                        {dummyChartData.map((e, i) => <Cell key={i} fill={i === 4 ? 'var(--accent-blue)' : 'rgba(37, 99, 235, 0.4)'} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Bottom Tab Navigation */}
        <div style={{ 
          position: 'absolute', bottom: 0, left: 0, right: 0, height: '70px',
          backgroundColor: 'var(--bg-card)', borderTop: '1px solid var(--border-color)',
          display: 'flex', justifyContent: 'space-around', alignItems: 'center', zIndex: 100
        }}>
          {[
            { id: 'Assignment', icon: Navigation, label: 'Assignment' },
            { id: 'Log', icon: ShieldAlert, label: 'Log Violation' },
            { id: 'Stats', icon: Activity, label: 'My Stats' }
          ].map(tab => (
            <div 
              key={tab.id} onClick={() => setActiveTab(tab.id)}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', cursor: 'pointer', color: activeTab === tab.id ? 'var(--accent-blue)' : 'var(--text-secondary)' }}
            >
              <tab.icon size={22} fill={activeTab === tab.id ? 'rgba(37,99,235,0.2)' : 'none'} />
              <span style={{ fontSize: '10px', fontWeight: activeTab === tab.id ? 700 : 500 }}>{tab.label}</span>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};

export default CopView;
