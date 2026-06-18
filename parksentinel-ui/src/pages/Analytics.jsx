import React, { useState, useEffect } from 'react';
import { getStats } from '../services/api';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { Calendar, Filter, ArrowUpRight, ArrowDownRight, Activity } from 'lucide-react';
import toast from 'react-hot-toast';
import '../styles/theme.css';

// ─── DUMMY DATA GENERATORS ──────────────────────────────────────────

const generateDummyLineData = () => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May'];
  return months.map(m => ({
    name: m,
    'Koramangala': Math.floor(100 + Math.random() * 50),
    'HSR Layout': Math.floor(80 + Math.random() * 40),
    'Madiwala': Math.floor(90 + Math.random() * 60),
    'Bellandur': Math.floor(110 + Math.random() * 70),
    'Shivaji Nagar': Math.floor(95 + Math.random() * 55),
  }));
};

const generateDummyHotspots = () => {
  return [
    { zone: 'Sony World Signal', count: 145, cis: 0.85 },
    { zone: 'Silk Board Junction', count: 132, cis: 0.91 },
    { zone: 'Agara Junction', count: 110, cis: 0.76 },
    { zone: 'Commercial Street', count: 98, cis: 0.65 },
    { zone: 'Bellandur Gate', count: 85, cis: 0.82 },
    { zone: 'Madiwala Check Post', count: 76, cis: 0.55 },
    { zone: 'Queens Road', count: 64, cis: 0.61 },
    { zone: '27th Main HSR', count: 58, cis: 0.45 },
    { zone: 'Koramangala 4th Block', count: 52, cis: 0.72 },
    { zone: 'Museum Road', count: 41, cis: 0.38 },
  ];
};

const generateDummyTableData = (byStationCounts) => {
  const stations = ['Koramangala', 'HSR Layout', 'Madiwala', 'Bellandur', 'Shivaji Nagar'];
  return stations.map(s => ({
    station: s,
    violations: byStationCounts[s] || Math.floor(200 + Math.random() * 100),
    avgCis: 0.4 + Math.random() * 0.4,
    tankerPct: Math.floor(5 + Math.random() * 20),
    dispatches: Math.floor(20 + Math.random() * 50),
    responseTime: Math.floor(10 + Math.random() * 15)
  }));
};

const generateDummyHeatmap = () => {
  const grid = [];
  for (let d = 0; d < 7; d++) {
    const row = [];
    for (let h = 0; h < 24; h++) {
      let base = 5;
      if (h >= 7 && h <= 10) base += 30;
      if (h >= 17 && h <= 20) base += 40;
      if (d === 5 || d === 6) base *= 0.6; // weekend drop
      row.push(Math.floor(base * Math.random()));
    }
    grid.push(row);
  }
  return grid;
};

const cisBucketsData = [
  { bucket: '0.0-0.2', count: 45 },
  { bucket: '0.2-0.4', count: 120 },
  { bucket: '0.4-0.6', count: 185 },
  { bucket: '0.6-0.8', count: 95 },
  { bucket: '0.8-1.0', count: 55 },
];

const COLORS = {
  TANKER: '#EF4444', 
  CAR: '#2563EB', 
  SCOOTER: '#06B6D4', 
  PASSENGER: '#F59E0B', 
  'MAXI-CAB': '#8B5CF6'
};

const Analytics = () => {
  const [stats, setStats] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: 'violations', direction: 'desc' });
  const [dateRange, setDateRange] = useState('Jan-May 2024');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await getStats();
      setStats(res.data);
    } catch (err) {
      toast.error('Failed to load analytics data');
    }
  };

  if (!stats) return <div style={{ padding: '24px', color: 'var(--text-muted)' }}>Loading analytics engine...</div>;

  // ─── DATA PREP ───────────────────────────────────────────────────────────
  
  // KPI logic
  let peakHourStr = 'N/A';
  if (stats.by_hour && stats.by_hour.length) {
    let max = -1, maxIdx = -1;
    stats.by_hour.forEach((count, idx) => { if(count > max) { max = count; maxIdx = idx; } });
    if(maxIdx !== -1) peakHourStr = `${maxIdx}:00`;
  }
  
  let topStation = 'N/A';
  if (stats.by_station) {
    let max = -1;
    for (let [s, c] of Object.entries(stats.by_station)) {
      if (c > max) { max = c; topStation = s; }
    }
  }

  // Row 2: Hours Bar
  const hourData = stats.by_hour.map((count, i) => ({ hour: `${i}:00`, count }));
  const maxHourCount = Math.max(...hourData.map(d => d.count));

  // Row 2: Days Bar
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const dayData = stats.by_day_of_week.map((count, i) => ({ day: days[i], count }));

  // Row 3: Pie
  const pieData = Object.entries(stats.by_vehicle_type).map(([k, v]) => ({ name: k, value: v }));

  // Row 5: Table Data
  let tableData = generateDummyTableData(stats.by_station);
  tableData.sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
    if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  const handleSort = (key) => {
    let direction = 'desc';
    if (sortConfig.key === key && sortConfig.direction === 'desc') direction = 'asc';
    setSortConfig({ key, direction });
  };

  // Row 6: Heatmap Grid
  const heatmapGrid = generateDummyHeatmap();
  const getHeatmapColor = (val) => {
    if (val === 0) return 'var(--bg-primary)';
    if (val < 10) return 'rgba(37, 99, 235, 0.4)';  // blue
    if (val < 25) return 'rgba(6, 182, 212, 0.6)';  // cyan
    if (val < 40) return 'rgba(245, 158, 11, 0.7)'; // amber
    return 'rgba(239, 68, 68, 0.8)';                // red
  };

  return (
    <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* ─── HEADER ────────────────────────────────────────── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2 style={{ fontSize: '24px', margin: '0 0 8px 0', color: 'var(--text-primary)' }}>Analytics & Insights</h2>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>Data deep-dive into violation patterns</p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <select 
            value={dateRange} onChange={e => setDateRange(e.target.value)}
            style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', padding: '8px 12px', borderRadius: '6px' }}
          >
            <option value="Last 7 days">Last 7 days</option>
            <option value="Last 30 days">Last 30 days</option>
            <option value="Jan-May 2024">Jan-May 2024</option>
          </select>
          <button style={{ padding: '8px 16px', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Filter size={16} /> Filters
          </button>
        </div>
      </div>

      {/* ─── ROW 1: KPI CARDS ──────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px' }}>
        {[
          { label: 'Total Violations Logged', value: stats.total_violations.toLocaleString(), trend: '+12%', up: true },
          { label: 'Avg Network CIS Score', value: stats.avg_cis.toFixed(2), trend: '-0.02', up: false },
          { label: 'Most Active Station', value: topStation, trend: 'stable', up: true },
          { label: 'Peak Violation Hour', value: peakHourStr, trend: 'consistent', up: true },
          { label: 'Total Tanker Violations', value: stats.total_tankers.toLocaleString(), trend: '+5%', up: false }
        ].map((kpi, i) => (
          <div key={i} style={{ backgroundColor: 'var(--bg-card)', padding: '20px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: 'var(--text-secondary)' }}>{kpi.label}</p>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '24px', color: 'var(--text-primary)' }}>{kpi.value}</h3>
            <span style={{ fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px', color: kpi.up ? 'var(--success-green)' : 'var(--critical-red)' }}>
              {kpi.up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />} {kpi.trend} vs last period
            </span>
          </div>
        ))}
      </div>

      {/* ─── ROW 2: HOURS & DAYS ───────────────────────────── */}
      <div style={{ display: 'flex', gap: '24px', height: '300px' }}>
        <div style={{ flex: 1, backgroundColor: 'var(--bg-card)', padding: '20px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
          <h4 style={{ margin: '0 0 16px 0', color: 'var(--text-primary)' }}>Violations by Hour of Day</h4>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={hourData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
              <XAxis dataKey="hour" stroke="var(--text-muted)" fontSize={11} tickMargin={8} />
              <YAxis stroke="var(--text-muted)" fontSize={11} />
              <Tooltip cursor={{fill: 'var(--bg-secondary)'}} contentStyle={{ backgroundColor: '#141B2D', border: '1px solid #1E2A42', color: '#fff' }} />
              <Bar dataKey="count" radius={[2, 2, 0, 0]}>
                {hourData.map((entry, index) => {
                  let fill = 'rgba(37, 99, 235, 0.4)'; // muted blue
                  if (entry.count > maxHourCount * 0.8) fill = 'var(--accent-blue)';
                  if (entry.count === maxHourCount) fill = 'var(--critical-red)';
                  return <Cell key={`cell-${index}`} fill={fill} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={{ flex: 1, backgroundColor: 'var(--bg-card)', padding: '20px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
          <h4 style={{ margin: '0 0 16px 0', color: 'var(--text-primary)' }}>Violations by Day of Week</h4>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dayData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
              <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={11} tickMargin={8} />
              <YAxis stroke="var(--text-muted)" fontSize={11} />
              <Tooltip cursor={{fill: 'var(--bg-secondary)'}} contentStyle={{ backgroundColor: '#141B2D', border: '1px solid #1E2A42', color: '#fff' }} />
              <Bar dataKey="count" radius={[2, 2, 0, 0]}>
                {dayData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={(index === 5 || index === 6) ? 'var(--accent-cyan)' : 'var(--accent-blue)'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ─── ROW 3: VEHICLES & CIS SCORE ────────────────────── */}
      <div style={{ display: 'flex', gap: '24px', height: '300px' }}>
        <div style={{ flex: 1, backgroundColor: 'var(--bg-card)', padding: '20px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
          <h4 style={{ margin: '0 0 16px 0', color: 'var(--text-primary)' }}>Vehicle Type Distribution</h4>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={pieData} innerRadius={60} outerRadius={90} paddingAngle={2} dataKey="value" label={({name, percent}) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[entry.name] || '#ccc'} />)}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#141B2D', border: '1px solid #1E2A42', color: '#fff' }} />
              <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px', color: 'var(--text-secondary)' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div style={{ flex: 1, backgroundColor: 'var(--bg-card)', padding: '20px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
          <h4 style={{ margin: '0 0 16px 0', color: 'var(--text-primary)' }}>CIS Score Distribution</h4>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={cisBucketsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
              <XAxis dataKey="bucket" stroke="var(--text-muted)" fontSize={11} tickMargin={8} />
              <YAxis stroke="var(--text-muted)" fontSize={11} />
              <Tooltip cursor={{fill: 'var(--bg-secondary)'}} contentStyle={{ backgroundColor: '#141B2D', border: '1px solid #1E2A42', color: '#fff' }} />
              <Bar dataKey="count" radius={[2, 2, 0, 0]}>
                <Cell fill="#10B981" />
                <Cell fill="#34D399" />
                <Cell fill="#FCD34D" />
                <Cell fill="#F59E0B" />
                <Cell fill="#EF4444" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ─── ROW 4: MONTHLY TREND ───────────────────────────── */}
      <div style={{ backgroundColor: 'var(--bg-card)', padding: '20px', borderRadius: '8px', border: '1px solid var(--border-color)', height: '350px' }}>
        <h4 style={{ margin: '0 0 16px 0', color: 'var(--text-primary)' }}>Monthly Violation Trend (Jan–May 2024)</h4>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={generateDummyLineData()}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
            <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} tickMargin={8} />
            <YAxis stroke="var(--text-muted)" fontSize={11} />
            <Tooltip contentStyle={{ backgroundColor: '#141B2D', border: '1px solid #1E2A42', color: '#fff' }} />
            <Legend wrapperStyle={{ fontSize: '12px' }} iconType="circle" />
            <Line type="monotone" dataKey="Koramangala" stroke="#2563EB" strokeWidth={3} dot={false} />
            <Line type="monotone" dataKey="HSR Layout" stroke="#06B6D4" strokeWidth={3} dot={false} />
            <Line type="monotone" dataKey="Madiwala" stroke="#F59E0B" strokeWidth={3} dot={false} />
            <Line type="monotone" dataKey="Bellandur" stroke="#EF4444" strokeWidth={3} dot={false} />
            <Line type="monotone" dataKey="Shivaji Nagar" stroke="#8B5CF6" strokeWidth={3} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* ─── ROW 5: HOTSPOTS & TABLE ───────────────────────── */}
      <div style={{ display: 'flex', gap: '24px', height: '400px' }}>
        <div style={{ flex: 1, backgroundColor: 'var(--bg-card)', padding: '20px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
          <h4 style={{ margin: '0 0 16px 0', color: 'var(--text-primary)' }}>Top 10 Violation Hotspots</h4>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart layout="vertical" data={generateDummyHotspots()} margin={{ left: 30 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" horizontal={false} />
              <XAxis type="number" stroke="var(--text-muted)" fontSize={11} />
              <YAxis type="category" dataKey="zone" stroke="var(--text-muted)" fontSize={11} width={120} tickLine={false} />
              <Tooltip cursor={{fill: 'var(--bg-secondary)'}} contentStyle={{ backgroundColor: '#141B2D', border: '1px solid #1E2A42', color: '#fff' }} />
              <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={16}>
                {generateDummyHotspots().map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.cis > 0.8 ? 'var(--critical-red)' : entry.cis > 0.6 ? 'var(--warning-amber)' : 'var(--accent-blue)'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={{ flex: 1.5, backgroundColor: 'var(--bg-card)', padding: '20px', borderRadius: '8px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column' }}>
          <h4 style={{ margin: '0 0 16px 0', color: 'var(--text-primary)' }}>Station Performance Table</h4>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead style={{ position: 'sticky', top: 0, backgroundColor: 'var(--bg-card)', zIndex: 1 }}>
                <tr style={{ color: 'var(--text-muted)', borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                  {['Station', 'Violations', 'Avg CIS', 'Tanker %', 'Dispatches', 'Avg Response (m)'].map((col, idx) => {
                    const keys = ['station', 'violations', 'avgCis', 'tankerPct', 'dispatches', 'responseTime'];
                    const key = keys[idx];
                    return (
                      <th key={key} onClick={() => handleSort(key)} style={{ padding: '12px 8px', cursor: 'pointer', userSelect: 'none' }}>
                        {col} {sortConfig.key === key ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {tableData.map((row, i) => (
                  <tr key={row.station} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '12px 8px', color: 'var(--text-primary)' }}>{row.station}</td>
                    <td style={{ padding: '12px 8px' }}>{row.violations.toLocaleString()}</td>
                    <td style={{ padding: '12px 8px' }}>
                      <span style={{ 
                        color: row.avgCis > 0.6 ? 'var(--critical-red)' : row.avgCis > 0.4 ? 'var(--warning-amber)' : 'var(--success-green)',
                        fontWeight: 600
                      }}>
                        {row.avgCis.toFixed(2)}
                      </span>
                    </td>
                    <td style={{ padding: '12px 8px' }}>{row.tankerPct}%</td>
                    <td style={{ padding: '12px 8px' }}>{row.dispatches}</td>
                    <td style={{ padding: '12px 8px' }}>{row.responseTime}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ─── ROW 6: HEATMAP GRID ───────────────────────────── */}
      <div style={{ backgroundColor: 'var(--bg-card)', padding: '20px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
        <h4 style={{ margin: '0 0 16px 0', color: 'var(--text-primary)' }}>Violation Heatmap by Hour + Day</h4>
        
        <div style={{ display: 'flex' }}>
          {/* Day Labels */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', paddingTop: '20px', paddingRight: '12px', color: 'var(--text-muted)', fontSize: '11px', textAlign: 'right' }}>
            {days.map(d => <div key={d} style={{ height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>{d}</div>)}
          </div>
          
          <div style={{ flex: 1, overflowX: 'auto' }}>
            {/* Hour Labels */}
            <div style={{ display: 'flex', gap: '4px', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '10px' }}>
              {Array.from({ length: 24 }).map((_, i) => <div key={i} style={{ width: '24px', textAlign: 'center' }}>{i}</div>)}
            </div>
            
            {/* Grid Cells */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {heatmapGrid.map((row, d) => (
                <div key={d} style={{ display: 'flex', gap: '4px' }}>
                  {row.map((val, h) => (
                    <div 
                      key={`${d}-${h}`} 
                      title={`${days[d]} ${h}:00 - ${val} violations`}
                      style={{ 
                        width: '24px', height: '24px', borderRadius: '4px',
                        backgroundColor: getHeatmapColor(val),
                        transition: 'transform 0.1s', cursor: 'pointer'
                      }}
                      onMouseOver={e => e.target.style.transform = 'scale(1.2)'}
                      onMouseOut={e => e.target.style.transform = 'scale(1)'}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '20px', fontSize: '11px', color: 'var(--text-muted)' }}>
          <span>Less</span>
          <div style={{ width: '16px', height: '16px', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '2px' }} />
          <div style={{ width: '16px', height: '16px', backgroundColor: 'rgba(37, 99, 235, 0.4)', borderRadius: '2px' }} />
          <div style={{ width: '16px', height: '16px', backgroundColor: 'rgba(6, 182, 212, 0.6)', borderRadius: '2px' }} />
          <div style={{ width: '16px', height: '16px', backgroundColor: 'rgba(245, 158, 11, 0.7)', borderRadius: '2px' }} />
          <div style={{ width: '16px', height: '16px', backgroundColor: 'rgba(239, 68, 68, 0.8)', borderRadius: '2px' }} />
          <span>More</span>
        </div>
      </div>

    </div>
  );
};

export default Analytics;
