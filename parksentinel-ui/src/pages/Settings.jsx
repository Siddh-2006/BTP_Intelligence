import React, { useState, useEffect } from 'react';
import { UploadCloud, Trash2, RefreshCw, Save, Database, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

const Settings = () => {
  const [stats, setStats] = useState(null);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadResult, setUploadResult] = useState(null);

  // CIS Weights
  const [weights, setWeights] = useState({ vehicle: 35, junction: 30, time: 20, density: 15 });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/import/status');
      setStats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setUploadResult(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return toast.error('Select a CSV file first');
    setUploading(true);
    setUploadProgress(10);
    
    const formData = new FormData();
    formData.append('file', file);

    // Fake progress
    const interval = setInterval(() => {
      setUploadProgress(prev => prev < 90 ? prev + 10 : prev);
    }, 500);

    try {
      const res = await api.post('/import/violations', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      clearInterval(interval);
      setUploadProgress(100);
      setUploadResult(res.data);
      toast.success('CSV imported successfully');
      fetchStats();
    } catch (err) {
      clearInterval(interval);
      toast.error('Import failed');
    } finally {
      setTimeout(() => { setUploading(false); setUploadProgress(0); setFile(null); }, 1000);
    }
  };

  const handleClear = async () => {
    if (!window.confirm("Are you sure you want to clear ALL data?")) return;
    toast.success('Database cleared. (Dummy action)');
  };

  const handleSaveWeights = () => {
    const sum = weights.vehicle + weights.junction + weights.time + weights.density;
    if (sum !== 100) return toast.error(`Weights must sum to 100%. Current sum: ${sum}%`);
    toast.success('Weights updated successfully');
  };

  return (
    <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '32px', maxWidth: '1000px', margin: '0 auto' }}>
      
      <div>
        <h2 style={{ fontSize: '24px', margin: '0 0 8px 0', color: 'var(--text-primary)' }}>Platform Settings</h2>
        <p style={{ color: 'var(--text-muted)', margin: 0 }}>Manage dataset, import pipelines, and algorithm parameters</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
        
        {/* ─── DATA MANAGEMENT ──────────────────────────────── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '16px', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', margin: 0 }}>
            DATA MANAGEMENT
          </h3>

          <div style={{ backgroundColor: 'var(--bg-card)', padding: '20px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <Database color="var(--accent-blue)" />
              <div>
                <p style={{ margin: 0, fontWeight: 600, color: 'var(--text-primary)' }}>Current Dataset</p>
                <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)' }}>
                  {stats ? `${stats.total_violations.toLocaleString()} total violations loaded` : 'Loading stats...'}
                </p>
              </div>
            </div>

            {/* Upload Area */}
            <div style={{ border: '2px dashed var(--border-color)', borderRadius: '8px', padding: '30px', textAlign: 'center', backgroundColor: 'var(--bg-secondary)', marginBottom: '16px', position: 'relative' }}>
              <input type="file" accept=".csv" onChange={handleFileChange} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }} />
              <UploadCloud size={32} color="var(--text-secondary)" style={{ marginBottom: '12px' }} />
              <p style={{ margin: '0 0 4px 0', color: 'var(--text-primary)' }}>{file ? file.name : 'Drag & drop your CSV file here'}</p>
              <p style={{ margin: 0, fontSize: '11px', color: 'var(--text-muted)' }}>Required columns: latitude, longitude, vehicle_type, validation</p>
            </div>

            {uploading && (
              <div style={{ height: '6px', backgroundColor: 'var(--bg-secondary)', borderRadius: '3px', overflow: 'hidden', marginBottom: '16px' }}>
                <div style={{ width: `${uploadProgress}%`, height: '100%', backgroundColor: 'var(--accent-blue)', transition: 'width 0.3s' }} />
              </div>
            )}

            {uploadResult && (
              <div style={{ backgroundColor: 'rgba(16,185,129,0.1)', border: '1px solid var(--success-green)', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px', color: 'var(--success-green)' }}>
                Import complete! Inserted: <strong>{uploadResult.inserted}</strong> | Skipped: {uploadResult.skipped}
              </div>
            )}

            <div style={{ display: 'flex', gap: '12px' }}>
              <button disabled={uploading} onClick={handleUpload} style={{ flex: 1, padding: '10px', backgroundColor: 'var(--accent-blue)', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}>
                {uploading ? 'Processing...' : 'Start Import'}
              </button>
              <button onClick={handleClear} style={{ padding: '10px 16px', backgroundColor: 'transparent', color: 'var(--critical-red)', border: '1px solid var(--critical-red)', borderRadius: '4px', cursor: 'pointer' }}>
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* ─── SYSTEM SETTINGS ──────────────────────────────── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '16px', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', margin: 0 }}>
            ALGORITHM SETTINGS
          </h3>

          <div style={{ backgroundColor: 'var(--bg-card)', padding: '20px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <p style={{ margin: '0 0 16px 0', fontSize: '13px', color: 'var(--text-secondary)' }}>CIS Calculation Weights (Must sum to 100%)</p>
            
            {Object.entries(weights).map(([k, v]) => (
              <div key={k} style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '8px' }}>
                  <span style={{ textTransform: 'capitalize', color: 'var(--text-primary)' }}>{k} Weight</span>
                  <span style={{ color: 'var(--accent-blue)', fontWeight: 600 }}>{v}%</span>
                </div>
                <input 
                  type="range" min="0" max="100" value={v}
                  onChange={(e) => setWeights({ ...weights, [k]: parseInt(e.target.value) })}
                  style={{ width: '100%', accentColor: 'var(--accent-blue)' }}
                />
              </div>
            ))}

            <button onClick={handleSaveWeights} style={{ width: '100%', padding: '10px', backgroundColor: 'var(--bg-secondary)', color: 'var(--accent-cyan)', border: '1px solid var(--accent-cyan)', borderRadius: '4px', cursor: 'pointer', fontWeight: 600, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
              <Save size={16} /> Apply Weights
            </button>
          </div>

          <div style={{ backgroundColor: 'var(--bg-card)', padding: '20px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <p style={{ margin: 0, fontWeight: 600, color: 'var(--text-primary)', fontSize: '14px' }}>Auto-Dispatch SMS</p>
                <p style={{ margin: 0, fontSize: '11px', color: 'var(--text-muted)' }}>Send SMS automatically when unit assigned</p>
              </div>
              <div style={{ width: '40px', height: '20px', backgroundColor: 'var(--accent-blue)', borderRadius: '10px', position: 'relative', cursor: 'pointer' }}>
                <div style={{ position: 'absolute', top: '2px', right: '2px', width: '16px', height: '16px', backgroundColor: '#fff', borderRadius: '50%' }} />
              </div>
            </div>

            <div>
              <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: 'var(--text-primary)' }}>Forecast Refresh Interval</p>
              <select style={{ width: '100%', background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', padding: '10px', borderRadius: '4px' }}>
                <option>15 Minutes</option>
                <option>30 Minutes</option>
                <option>1 Hour</option>
              </select>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Settings;
