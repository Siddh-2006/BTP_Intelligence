import React, { useState, useEffect } from 'react';
import api, { getDispatchHistory } from '../services/api';
import { 
  Download, Filter, List as ListIcon, Clock, ChevronDown, MessageSquare, AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import '../styles/theme.css';

const DispatchLog = () => {
  const [logs, setLogs] = useState([]);
  const [viewMode, setViewMode] = useState('table'); // table | timeline
  const [filterTab, setFilterTab] = useState('All'); // All | Active | Cleared | Cancelled

  const fetchLogs = async () => {
    try {
      // Base history
      const historyRes = await getDispatchHistory();
      let merged = [...historyRes.data];

      // Poll active
      const activeRes = await api.get('/dispatch/active');
      const activeDocs = activeRes.data;

      // Merge active into history (replace if exists, push if new)
      activeDocs.forEach(activeLog => {
        const idx = merged.findIndex(l => l._id === activeLog._id);
        if (idx >= 0) merged[idx] = activeLog;
        else merged.push(activeLog);
      });

      // Sort by dispatched_at desc
      merged.sort((a, b) => new Date(b.dispatched_at) - new Date(a.dispatched_at));
      setLogs(merged);
    } catch (err) {
      toast.error('Failed to load dispatch history');
    }
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkCleared = async (id) => {
    try {
      await api.patch(`/dispatch/${id}/clear`);
      toast.success('Dispatch marked as cleared');
      fetchLogs();
    } catch (err) {
      toast.error('Action failed');
    }
  };

  const activeCount = logs.filter(l => l.status === 'active').length;
  const clearedToday = logs.filter(l => l.status === 'cleared' && new Date(l.cleared_at).toDateString() === new Date().toDateString()).length;
  const avgClearTime = 42; // Dummy stat for now

  const filteredLogs = logs.filter(l => filterTab === 'All' || l.status.toLowerCase() === filterTab.toLowerCase());

  return (
    <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '24px', margin: '0 0 8px 0', color: 'var(--text-primary)' }}>Dispatch Log</h2>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>Historical and active deployment records</p>
        </div>
        <button style={{ padding: '8px 16px', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Download size={16} /> Export CSV
        </button>
      </div>

      {/* Filter Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--bg-card)', padding: '12px 20px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          {['All', 'Active', 'Cleared', 'Cancelled'].map(tab => (
            <button 
              key={tab} onClick={() => setFilterTab(tab)}
              style={{ padding: '6px 16px', borderRadius: '20px', cursor: 'pointer', fontSize: '13px', fontWeight: 600,
                backgroundColor: filterTab === tab ? 'var(--accent-blue)' : 'transparent',
                color: filterTab === tab ? '#fff' : 'var(--text-secondary)',
                border: filterTab === tab ? 'none' : '1px solid var(--border-color)'
              }}
            >
              {tab}
            </button>
          ))}
        </div>
        
        <div style={{ display: 'flex', gap: '12px' }}>
          <select style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', padding: '6px 12px', borderRadius: '4px' }}>
            <option>All Stations</option>
          </select>
          <input type="date" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', padding: '6px 12px', borderRadius: '4px' }} />
          <button onClick={() => setViewMode(viewMode === 'table' ? 'timeline' : 'table')} style={{ padding: '6px 12px', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
            {viewMode === 'table' ? <Clock size={16} /> : <ListIcon size={16} />} 
            {viewMode === 'table' ? 'Timeline View' : 'Table View'}
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
        <div style={{ backgroundColor: 'var(--bg-card)', padding: '20px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
          <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: 'var(--text-secondary)' }}>Active Dispatches</p>
          <h3 style={{ margin: 0, fontSize: '28px', color: 'var(--critical-red)' }}>{activeCount}</h3>
        </div>
        <div style={{ backgroundColor: 'var(--bg-card)', padding: '20px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
          <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: 'var(--text-secondary)' }}>Cleared Today</p>
          <h3 style={{ margin: 0, fontSize: '28px', color: 'var(--success-green)' }}>{clearedToday}</h3>
        </div>
        <div style={{ backgroundColor: 'var(--bg-card)', padding: '20px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
          <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: 'var(--text-secondary)' }}>Avg Clearance Time</p>
          <h3 style={{ margin: 0, fontSize: '28px', color: 'var(--text-primary)' }}>{avgClearTime} mins</h3>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '8px', border: '1px solid var(--border-color)', flex: 1, overflow: 'hidden' }}>
        
        {viewMode === 'table' ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead style={{ backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)' }}>
                <tr style={{ color: 'var(--text-muted)', textAlign: 'left' }}>
                  <th style={{ padding: '12px 16px' }}>#</th>
                  <th style={{ padding: '12px 16px' }}>Zone</th>
                  <th style={{ padding: '12px 16px' }}>Unit</th>
                  <th style={{ padding: '12px 16px' }}>CIS</th>
                  <th style={{ padding: '12px 16px' }}>Dispatched</th>
                  <th style={{ padding: '12px 16px' }}>Duration</th>
                  <th style={{ padding: '12px 16px' }}>Status</th>
                  <th style={{ padding: '12px 16px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log, i) => {
                  const isAct = log.status === 'active';
                  const isClr = log.status === 'cleared';
                  
                  let durText = '-';
                  if (isClr && log.cleared_at) {
                    const diffMins = Math.floor((new Date(log.cleared_at) - new Date(log.dispatched_at)) / 60000);
                    durText = `${diffMins} min`;
                  } else if (isAct) {
                    const diffMins = Math.floor((new Date() - new Date(log.dispatched_at)) / 60000);
                    durText = `${diffMins} min (ongoing)`;
                  }

                  return (
                    <tr key={log._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>{log._id.slice(-5)}</td>
                      <td style={{ padding: '12px 16px', fontWeight: 600 }}>{log.zone}</td>
                      <td style={{ padding: '12px 16px' }}>{log.unit_id}</td>
                      <td style={{ padding: '12px 16px' }}>{log.cis_at_dispatch?.toFixed(2) || '0.00'}</td>
                      <td style={{ padding: '12px 16px', color: 'var(--text-secondary)' }}>{new Date(log.dispatched_at).toLocaleTimeString()}</td>
                      <td style={{ padding: '12px 16px', color: 'var(--text-secondary)' }}>{durText}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ 
                          padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold',
                          backgroundColor: isAct ? 'rgba(239,68,68,0.1)' : isClr ? 'rgba(16,185,129,0.1)' : 'rgba(148,163,184,0.1)',
                          color: isAct ? 'var(--critical-red)' : isClr ? 'var(--success-green)' : 'var(--text-muted)',
                          border: `1px solid ${isAct ? 'rgba(239,68,68,0.3)' : isClr ? 'rgba(16,185,129,0.3)' : 'rgba(148,163,184,0.3)'}`,
                          animation: isAct ? 'pulse-red 2s infinite' : 'none'
                        }}>
                          {log.status.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        {isAct && (
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button onClick={() => handleMarkCleared(log._id)} style={{ padding: '4px 10px', background: 'var(--success-green)', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '11px' }}>Clear</button>
                            <button style={{ padding: '4px 10px', background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: '4px', cursor: 'pointer', fontSize: '11px' }}>Cancel</button>
                          </div>
                        )}
                        {isClr && log.sms_sent && (
                          <button title={log.sms_text} style={{ padding: '4px', background: 'none', color: 'var(--accent-blue)', border: 'none', cursor: 'pointer' }}>
                            <MessageSquare size={16} />
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ padding: '30px', maxHeight: '500px', overflowY: 'auto' }}>
            <div style={{ position: 'relative', borderLeft: '2px solid var(--border-color)', marginLeft: '20px' }}>
              {filteredLogs.map((log) => {
                const isAct = log.status === 'active';
                return (
                  <div key={log._id} style={{ position: 'relative', marginBottom: '30px', paddingLeft: '30px' }}>
                    <div style={{ 
                      position: 'absolute', left: '-11px', top: '0', width: '20px', height: '20px', borderRadius: '50%',
                      backgroundColor: isAct ? 'var(--critical-red)' : 'var(--bg-secondary)', border: '4px solid var(--bg-card)'
                    }} />
                    <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <h4 style={{ margin: 0, fontSize: '15px' }}>{log.zone}</h4>
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{new Date(log.dispatched_at).toLocaleTimeString()}</span>
                      </div>
                      <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: 'var(--text-secondary)' }}>Unit {log.unit_id} dispatched.</p>
                      {log.sms_sent && (
                        <div style={{ padding: '10px', backgroundColor: 'rgba(37,99,235,0.1)', borderLeft: '2px solid var(--accent-blue)', fontSize: '12px', color: 'var(--text-primary)' }}>
                          "{log.sms_text}"
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default DispatchLog;
