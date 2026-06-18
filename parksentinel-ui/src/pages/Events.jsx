import React, { useState, useEffect } from 'react';
import { getEvents, getUnits } from '../services/api';
import { Calendar, MapPin, Users, X } from 'lucide-react';
import { BarChart, Bar, ResponsiveContainer, Tooltip } from 'recharts';
import toast from 'react-hot-toast';
import '../styles/theme.css';

const dummyImpactData = [
  { time: '-2h', count: 10 },
  { time: '-1h', count: 25 },
  { time: 'Event', count: 80 },
  { time: '+1h', count: 45 },
  { time: '+2h', count: 15 }
];

const Events = () => {
  const [events, setEvents] = useState([]);
  const [units, setUnits] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [eRes, uRes] = await Promise.all([getEvents(), getUnits()]);
      setEvents(eRes.data);
      setUnits(uRes.data);
    } catch (err) {
      toast.error('Failed to load events data');
    }
  };

  const openAllocateModal = (event) => {
    setSelectedEvent(event);
    setShowModal(true);
  };

  const handleAllocate = () => {
    toast.success(`Units successfully allocated for ${selectedEvent?.event_name}`);
    setShowModal(false);
  };

  const handleAddEvent = (e) => {
    e.preventDefault();
    toast.success('Event added successfully!');
    setShowAddForm(false);
    // In real app, we'd post to backend then fetch
  };

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '24px', margin: '0 0 8px 0', color: 'var(--text-primary)' }}>Event Management</h2>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>Plan enforcement for scheduled events</p>
        </div>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          style={{ padding: '10px 20px', backgroundColor: 'var(--accent-blue)', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Calendar size={18} /> {showAddForm ? 'Cancel' : 'Add Event'}
        </button>
      </div>

      {/* Add Event Form */}
      {showAddForm && (
        <div style={{ backgroundColor: 'var(--bg-card)', padding: '20px', borderRadius: '8px', border: '1px solid var(--border-color)', marginBottom: '24px' }}>
          <h4 style={{ margin: '0 0 16px 0' }}>Register New Event</h4>
          <form onSubmit={handleAddEvent} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <input required placeholder="Event Name" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', padding: '10px', borderRadius: '4px' }} />
            <select required style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', padding: '10px', borderRadius: '4px' }}>
              <option value="">Select Location...</option>
              <option value="Koramangala">Koramangala</option>
              <option value="Shivaji Nagar">Shivaji Nagar</option>
              <option value="Bellandur">Bellandur</option>
            </select>
            <input required type="date" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', padding: '10px', borderRadius: '4px' }} />
            <input required type="time" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', padding: '10px', borderRadius: '4px' }} />
            <select required style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', padding: '10px', borderRadius: '4px', gridColumn: 'span 2' }}>
              <option value="">Expected Attendance / Impact...</option>
              <option value="Low">Low Impact</option>
              <option value="Medium">Medium Impact</option>
              <option value="High">High Impact</option>
            </select>
            <button type="submit" style={{ gridColumn: 'span 2', padding: '12px', backgroundColor: 'var(--success-green)', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}>
              Submit Event Profile
            </button>
          </form>
        </div>
      )}

      {/* Events Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '24px' }}>
        {events.map((e, i) => (
          <div key={i} style={{ backgroundColor: 'var(--bg-card)', borderRadius: '8px', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
            
            {/* Card Header */}
            <div style={{ padding: '20px', borderBottom: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <h3 style={{ margin: 0, fontSize: '18px', color: 'var(--text-primary)' }}>{e.event_name}</h3>
                <span style={{ 
                  fontSize: '11px', padding: '4px 8px', borderRadius: '12px', fontWeight: 'bold',
                  backgroundColor: e.expected_severity === 'high' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                  color: e.expected_severity === 'high' ? 'var(--critical-red)' : 'var(--warning-amber)'
                }}>
                  {e.expected_severity.toUpperCase()} IMPACT
                </span>
              </div>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><MapPin size={14} /> {e.location}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Calendar size={14} /> {new Date(e.date).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Card Body */}
            <div style={{ padding: '20px' }}>
              <p style={{ margin: '0 0 12px 0', fontSize: '12px', color: 'var(--text-muted)' }}>AFFECTED ZONES</p>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
                {e.zones_affected.map(z => (
                  <span key={z} style={{ fontSize: '12px', padding: '4px 10px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '14px', color: 'var(--text-primary)' }}>
                    {z}
                  </span>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: 'var(--text-muted)' }}>RECOMMENDED UNITS</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '24px', fontWeight: 700, color: 'var(--accent-blue)' }}>
                    <Users size={24} /> {e.recommended_units}
                  </div>
                </div>
                
                <div style={{ flex: 1 }}>
                  <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: 'var(--text-muted)' }}>IMPACT TIMELINE</p>
                  <div style={{ height: '40px', width: '100%' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={dummyImpactData}>
                        <Tooltip contentStyle={{ backgroundColor: '#141B2D', border: 'none', color: '#fff', fontSize: '11px' }} cursor={{fill: 'var(--bg-secondary)'}} />
                        <Bar dataKey="count" fill="var(--accent-cyan)" radius={[2, 2, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => openAllocateModal(e)}
                style={{ width: '100%', padding: '10px', backgroundColor: 'var(--bg-secondary)', color: 'var(--accent-cyan)', border: '1px solid var(--accent-cyan)', borderRadius: '4px', cursor: 'pointer', fontWeight: 600, transition: 'all 0.2s' }}
              >
                Allocate Units
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Allocate Modal Overlay */}
      {showModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1000,
          backgroundColor: 'rgba(10, 14, 26, 0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div style={{ backgroundColor: 'var(--bg-card)', width: '500px', borderRadius: '8px', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
            <div style={{ padding: '20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}>Allocate Units: {selectedEvent?.event_name}</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            
            <div style={{ padding: '20px' }}>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
                Recommendation: {selectedEvent?.recommended_units} units required for expected traffic spikes in {selectedEvent?.zones_affected.join(', ')}.
              </p>
              
              <div style={{ border: '1px solid var(--border-color)', borderRadius: '6px', overflow: 'hidden', marginBottom: '20px' }}>
                {units.map(u => (
                  <div key={u.unit_id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-secondary)' }}>
                    <input type="checkbox" style={{ width: '16px', height: '16px' }} />
                    <div>
                      <p style={{ margin: 0, fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)' }}>{u.unit_name} ({u.officer_name})</p>
                      <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)' }}>Status: {u.status} {u.status === 'deployed' && `- ${u.current_zone}`}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button onClick={() => setShowModal(false)} style={{ padding: '10px 20px', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', borderRadius: '4px', cursor: 'pointer' }}>
                  Cancel
                </button>
                <button onClick={handleAllocate} style={{ padding: '10px 20px', backgroundColor: 'var(--accent-blue)', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}>
                  Confirm Allocation
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Events;
