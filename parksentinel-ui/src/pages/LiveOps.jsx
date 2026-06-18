import React, { useState, useEffect } from 'react';
import { 
  MapContainer, TileLayer, CircleMarker, Marker, Popup, useMap 
} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { 
  RadialBarChart, RadialBar, PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer 
} from 'recharts';
import { 
  ShieldAlert, Activity, Navigation, X, Truck, Car, Bike, AlertTriangle, CheckCircle 
} from 'lucide-react';
import toast from 'react-hot-toast';
import { 
  getHeatmap, getHotspots, getPriorityQueue, getUnits, getZoneDetail, dispatchUnit, freeUnit 
} from '../services/api';
import L from 'leaflet';

// ─── Leaflet Icon Fix ──────────────────────────────────────────
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const customUnitIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const customClusterIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// ─── Components ────────────────────────────────────────────────
const CISBadge = ({ score }) => {
  let color = 'var(--success-green)';
  if (score > 0.75) color = 'var(--critical-red)';
  else if (score >= 0.4) color = 'var(--warning-amber)';

  return (
    <span style={{
      backgroundColor: color, color: '#fff', padding: '2px 6px',
      borderRadius: '4px', fontSize: '12px', fontWeight: 'bold'
    }}>
      CIS {(score).toFixed(2)}
    </span>
  );
};

const VehicleIcon = ({ type, size = 16 }) => {
  switch (type) {
    case 'TANKER': case 'MAXI-CAB': case 'PASSENGER': return <Truck size={size} />;
    case 'SCOOTER': return <Bike size={size} />;
    default: return <Car size={size} />;
  }
};

const LiveOps = () => {
  // Map State
  const [activeLayer, setActiveLayer] = useState('Heatmap'); // Heatmap | Clusters | Units
  const [stationFilter, setStationFilter] = useState('');
  const [timeFilter, setTimeFilter] = useState('All'); // 2hrs | Today | This Week | All
  
  // Data State
  const [heatmapData, setHeatmapData] = useState([]);
  const [hotspotsData, setHotspotsData] = useState([]);
  const [queueData, setQueueData] = useState([]);
  const [unitsData, setUnitsData] = useState([]);
  
  // Detail State
  const [selectedZone, setSelectedZone] = useState(null);
  const [zoneDetail, setZoneDetail] = useState(null);
  const [dispatchUnitId, setDispatchUnitId] = useState('');

  const fetchData = async () => {
    try {
      // Fetch queue and units
      const [queueRes, unitsRes] = await Promise.all([
        getPriorityQueue(), getUnits()
      ]);
      setQueueData(queueRes.data);
      setUnitsData(unitsRes.data);

      // Fetch map data based on layer
      let hours = '';
      if (timeFilter === '2hrs') hours = 2;
      else if (timeFilter === 'Today') hours = 24;
      else if (timeFilter === 'This Week') hours = 168;

      if (activeLayer === 'Heatmap') {
        const res = await getHeatmap({ station: stationFilter, hours });
        setHeatmapData(res.data);
      } else if (activeLayer === 'Clusters') {
        const res = await getHotspots();
        setHotspotsData(res.data);
      }
    } catch (err) {
      toast.error('Failed to sync live data');
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [activeLayer, stationFilter, timeFilter]);

  const loadZoneDetail = async (zoneName) => {
    setSelectedZone(zoneName);
    try {
      const res = await getZoneDetail(zoneName);
      setZoneDetail(res.data);
    } catch (err) {
      toast.error('Failed to load zone details');
    }
  };

  const handleDispatch = async (unitId, zone) => {
    if (!unitId) return toast.error('Select a unit first');
    try {
      await dispatchUnit(unitId, zone);
      toast.success(`Unit dispatched to ${zone}`);
      fetchData();
      if (selectedZone === zone) loadZoneDetail(zone);
    } catch (err) {
      toast.error('Dispatch failed');
    }
  };

  const handleFreeUnit = async (unitId) => {
    try {
      await freeUnit(unitId);
      toast.success('Unit marked as available');
      fetchData();
    } catch (err) {
      toast.error('Failed to update unit');
    }
  };

  // Recharts Data Prep for Zone Detail
  const gaugeData = zoneDetail ? [{ name: 'CIS', value: zoneDetail.avg_cis * 100, fill: zoneDetail.avg_cis > 0.75 ? 'var(--critical-red)' : 'var(--warning-amber)' }] : [];
  const pieData = zoneDetail ? Object.entries(zoneDetail.vehicle_mix).map(([k, v]) => ({ name: k, value: parseFloat(v) })) : [];
  const pieColors = ['#2563EB', '#06B6D4', '#F59E0B', '#EF4444', '#10B981'];

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 56px)' }}>
      
      {/* ─── LEFT SIDE: MAP (65%) ────────────────────────────── */}
      <div style={{ width: '65%', position: 'relative', borderRight: '1px solid var(--border-color)' }}>
        
        {/* Map Controls Strip */}
        <div style={{
          position: 'absolute', top: 20, left: 20, right: 20, zIndex: 1000,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          backgroundColor: 'var(--bg-card)', padding: '10px 16px', borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.5)', border: '1px solid var(--border-color)'
        }}>
          {/* Layer Toggles */}
          <div style={{ display: 'flex', gap: '8px' }}>
            {['Heatmap', 'Clusters', 'Units'].map(layer => (
              <button
                key={layer}
                onClick={() => setActiveLayer(layer)}
                style={{
                  backgroundColor: activeLayer === layer ? 'var(--accent-blue)' : 'transparent',
                  color: activeLayer === layer ? '#fff' : 'var(--text-secondary)',
                  border: `1px solid ${activeLayer === layer ? 'var(--accent-blue)' : 'var(--border-color)'}`,
                  padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '13px', fontWeight: 600
                }}
              >
                {layer}
              </button>
            ))}
          </div>

          {/* Filters */}
          <div style={{ display: 'flex', gap: '12px' }}>
            <select 
              value={stationFilter} onChange={e => setStationFilter(e.target.value)}
              style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', padding: '6px', borderRadius: '4px' }}
            >
              <option value="">All Stations</option>
              <option value="Koramangala">Koramangala</option>
              <option value="HSR Layout">HSR Layout</option>
              <option value="Madiwala">Madiwala</option>
              <option value="Bellandur">Bellandur</option>
              <option value="Shivaji Nagar">Shivaji Nagar</option>
            </select>

            <select 
              value={timeFilter} onChange={e => setTimeFilter(e.target.value)}
              style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', padding: '6px', borderRadius: '4px' }}
            >
              <option value="All">All Time</option>
              <option value="2hrs">Last 2hrs</option>
              <option value="Today">Today</option>
              <option value="This Week">This Week</option>
            </select>
          </div>
        </div>

        <MapContainer center={[12.9716, 77.5946]} zoom={12} style={{ height: '100%', width: '100%', backgroundColor: '#000' }} zoomControl={false}>
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          />
          
          {activeLayer === 'Heatmap' && heatmapData.map((h, i) => (
            <CircleMarker
              key={i}
              center={[h.lat, h.lng]}
              radius={Math.max(8, Math.min(25, h.count * 1.5))}
              fillColor={h.avg_cis > 0.7 ? '#EF4444' : h.avg_cis >= 0.4 ? '#F59E0B' : '#10B981'}
              color="transparent"
              fillOpacity={0.6}
            >
              <Popup className="custom-popup">
                <div style={{ color: '#000', padding: '4px' }}>
                  <h4 style={{ margin: '0 0 8px 0' }}>Hex Grid {h.lat.toFixed(2)}, {h.lng.toFixed(2)}</h4>
                  <p style={{ margin: '4px 0' }}><strong>Violations:</strong> {h.count}</p>
                  <p style={{ margin: '4px 0' }}><strong>Avg CIS:</strong> {h.avg_cis.toFixed(2)}</p>
                  <p style={{ margin: '4px 0' }}><strong>Top Vehicle:</strong> {h.top_vehicle_type}</p>
                </div>
              </Popup>
            </CircleMarker>
          ))}

          {activeLayer === 'Clusters' && hotspotsData.map((c, i) => (
            <Marker key={i} position={[c.center_lat, c.center_lng]} icon={customClusterIcon}>
              <Popup>
                <div style={{ color: '#000' }}>
                  <h4>Cluster #{c.cluster_id}</h4>
                  <p>{c.top_station}</p>
                  <p>Count: {c.count} | CIS: {c.avg_cis.toFixed(2)}</p>
                  <button onClick={() => loadZoneDetail(c.top_station)} style={{ padding: '4px 8px', background: '#2563EB', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', marginTop: '8px' }}>
                    View Details
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}

          {activeLayer === 'Units' && unitsData.map(u => (
             u.last_location && u.last_location.lat ? (
              <Marker key={u.unit_id} position={[u.last_location.lat, u.last_location.lng]} icon={customUnitIcon}>
                <Popup>
                  <div style={{ color: '#000' }}>
                    <h4>{u.unit_name} ({u.unit_id})</h4>
                    <p>Status: {u.status}</p>
                    <p>Zone: {u.current_zone}</p>
                    <p>Officer: {u.officer_name}</p>
                  </div>
                </Popup>
              </Marker>
             ) : null
          ))}
        </MapContainer>
      </div>

      {/* ─── RIGHT SIDE: QUEUE & PANEL (35%) ─────────────────── */}
      <div style={{ width: '35%', backgroundColor: 'var(--bg-primary)', display: 'flex', flexDirection: 'column', position: 'relative' }}>
        
        {/* Main Queue View */}
        <div style={{ padding: '24px', flex: 1, overflowY: 'auto' }}>
          <div style={{ marginBottom: '20px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertTriangle color="var(--warning-amber)" /> Priority Queue
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Real-time enforcement ranking</p>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', padding: '4px 12px', background: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>All</span>
            <span style={{ fontSize: '12px', color: 'var(--critical-red)', padding: '4px 12px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '12px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>Critical</span>
          </div>

          {/* Queue List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {queueData.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No active priorities.</p> : 
              queueData.map(q => {
                const isCritical = q.cis_aggregate > 10; // Dummy threshold for red border
                return (
                  <div key={q.zone} style={{
                    backgroundColor: 'var(--bg-card)', borderRadius: '8px', padding: '16px',
                    borderLeft: `4px solid ${isCritical ? 'var(--critical-red)' : 'var(--accent-blue)'}`,
                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ backgroundColor: 'var(--bg-secondary)', padding: '2px 6px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>#{q.rank}</span>
                        <h4 style={{ margin: 0, fontSize: '15px' }}>{q.zone}</h4>
                      </div>
                      <CISBadge score={q.cis_aggregate / (q.violation_count || 1)} />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                      <span>{q.violation_count} Violations</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><VehicleIcon type={q.top_vehicle} /> {q.top_vehicle}</span>
                      <span>{q.available_units} Units</span>
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <select 
                        id={`dispatch-${q.zone}`}
                        style={{ flex: 1, background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', borderRadius: '4px', padding: '6px' }}
                      >
                        <option value="">Select Unit...</option>
                        {unitsData.filter(u => u.status === 'available').map(u => (
                          <option key={u.unit_id} value={u.unit_id}>{u.unit_name} ({u.officer_name})</option>
                        ))}
                      </select>
                      <button 
                        onClick={() => {
                          const unitId = document.getElementById(`dispatch-${q.zone}`).value;
                          handleDispatch(unitId, q.zone);
                        }}
                        style={{ padding: '6px 12px', backgroundColor: 'var(--accent-blue)', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}
                      >
                        Dispatch
                      </button>
                      <button 
                        onClick={() => loadZoneDetail(q.zone)}
                        style={{ padding: '6px 12px', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', borderRadius: '4px', cursor: 'pointer' }}
                      >
                        Details
                      </button>
                    </div>
                  </div>
                );
              })
            }
          </div>
        </div>

        {/* Units Status Strip (Bottom 120px) */}
        <div style={{ 
          height: '140px', borderTop: '1px solid var(--border-color)', backgroundColor: 'var(--bg-secondary)', padding: '16px', overflowX: 'auto' 
        }}>
          <h4 style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '12px', marginTop: 0 }}>UNIT STATUS</h4>
          <div style={{ display: 'flex', gap: '12px' }}>
            {unitsData.map(u => (
              <div key={u.unit_id} style={{ 
                minWidth: '160px', backgroundColor: 'var(--bg-card)', padding: '12px', borderRadius: '6px', border: '1px solid var(--border-color)' 
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '14px', fontWeight: 600 }}>{u.unit_name}</span>
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: u.status === 'available' ? 'var(--success-green)' : u.status === 'deployed' ? 'var(--critical-red)' : 'var(--warning-amber)' }} />
                </div>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '0 0 8px 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {u.status === 'deployed' ? `At ${u.current_zone}` : u.status}
                </p>
                {u.status !== 'available' && (
                  <button onClick={() => handleFreeUnit(u.unit_id)} style={{ width: '100%', padding: '4px', fontSize: '11px', background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', borderRadius: '4px', cursor: 'pointer' }}>
                    Free Now
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* ─── ZONE DETAIL DRAWER ──────────────────────────────── */}
        <div style={{
          position: 'absolute', top: 0, right: selectedZone ? 0 : '-100%', bottom: 0, width: '100%',
          backgroundColor: 'var(--bg-primary)', borderLeft: '1px solid var(--border-color)',
          transition: 'right 0.3s ease', zIndex: 50, display: 'flex', flexDirection: 'column'
        }}>
          {selectedZone && zoneDetail && (
            <>
              {/* Drawer Header */}
              <div style={{ padding: '20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontSize: '18px' }}>{selectedZone} Intelligence</h3>
                <button onClick={() => setSelectedZone(null)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                  <X size={24} />
                </button>
              </div>

              {/* Drawer Body */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
                
                {/* Charts Row */}
                <div style={{ display: 'flex', gap: '20px', marginBottom: '24px' }}>
                  <div style={{ flex: 1, backgroundColor: 'var(--bg-card)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-color)', textAlign: 'center' }}>
                    <h4 style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px' }}>Avg CIS</h4>
                    <div style={{ height: '100px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <RadialBarChart cx="50%" cy="100%" innerRadius="70%" outerRadius="100%" barSize={10} data={gaugeData} startAngle={180} endAngle={0}>
                          <RadialBar minAngle={15} background clockWise dataKey="value" />
                        </RadialBarChart>
                      </ResponsiveContainer>
                    </div>
                    <div style={{ fontSize: '24px', fontWeight: 700, marginTop: '-30px' }}>{zoneDetail.avg_cis.toFixed(2)}</div>
                  </div>

                  <div style={{ flex: 1, backgroundColor: 'var(--bg-card)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                    <h4 style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px', textAlign: 'center' }}>Vehicle Mix</h4>
                    <div style={{ height: '100px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={pieData} innerRadius={30} outerRadius={45} paddingAngle={2} dataKey="value">
                            {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />)}
                          </Pie>
                          <Tooltip contentStyle={{ backgroundColor: '#141B2D', border: 'none' }} itemStyle={{ color: '#F1F5F9' }} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* Trend Chart */}
                <div style={{ backgroundColor: 'var(--bg-card)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-color)', marginBottom: '24px' }}>
                  <h4 style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>24h Hourly Trend</h4>
                  <div style={{ height: '120px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={zoneDetail.hourly_trend.map((v, i) => ({ hour: i, count: v }))}>
                        <defs>
                          <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--accent-blue)" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="var(--accent-blue)" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="hour" hide />
                        <Tooltip contentStyle={{ backgroundColor: '#141B2D', border: 'none', color: '#fff' }} />
                        <Area type="monotone" dataKey="count" stroke="var(--accent-blue)" fillOpacity={1} fill="url(#colorCount)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Recent Violations */}
                <div style={{ marginBottom: '24px' }}>
                  <h4 style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '12px' }}>Recent Violations</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {zoneDetail.violations_last_4h.slice(0, 5).map(v => (
                      <div key={v._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: 'var(--bg-secondary)', borderRadius: '6px' }}>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                          <VehicleIcon type={v.vehicle_type} />
                          <div>
                            <p style={{ margin: 0, fontSize: '13px', fontWeight: 500 }}>{v.vehicle_number}</p>
                            <p style={{ margin: 0, fontSize: '11px', color: 'var(--text-muted)' }}>{v.violation_1}</p>
                          </div>
                        </div>
                        <span style={{ fontSize: '12px', color: v.cis_score > 0.7 ? 'var(--critical-red)' : 'var(--text-secondary)' }}>CIS {v.cis_score.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Dispatch Action */}
                <div style={{ backgroundColor: 'rgba(37, 99, 235, 0.1)', padding: '16px', borderRadius: '8px', border: '1px solid rgba(37, 99, 235, 0.3)' }}>
                  <h4 style={{ fontSize: '14px', color: 'var(--accent-blue)', margin: '0 0 12px 0' }}>Deploy Unit to {selectedZone}</h4>
                  
                  <select 
                    id="drawer-dispatch-select"
                    style={{ width: '100%', background: 'var(--bg-primary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', borderRadius: '4px', padding: '10px', marginBottom: '12px' }}
                  >
                    <option value="">Select Available Unit...</option>
                    {unitsData.filter(u => u.status === 'available').map(u => (
                      <option key={u.unit_id} value={u.unit_id}>{u.unit_name} - {u.officer_name}</option>
                    ))}
                  </select>

                  <textarea 
                    defaultValue={`BTP Alert: Proceed to ${selectedZone} immediately. High CIS density.`}
                    style={{ width: '100%', height: '60px', background: 'var(--bg-primary)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: '4px', padding: '10px', marginBottom: '12px', resize: 'none', fontSize: '12px' }}
                  />

                  <button 
                    onClick={() => {
                      const unitId = document.getElementById('drawer-dispatch-select').value;
                      handleDispatch(unitId, selectedZone);
                    }}
                    style={{ width: '100%', padding: '12px', backgroundColor: 'var(--accent-blue)', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
                  >
                    <Navigation size={18} /> Confirm Dispatch
                  </button>
                </div>

              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveOps;
