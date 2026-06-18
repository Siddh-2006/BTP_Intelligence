import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Violations
export const getHeatmap = (params) => api.get('/violations/heatmap', { params });
export const getHotspots = () => api.get('/violations/hotspots');
export const getStats = () => api.get('/violations/stats');

// Priority
export const getPriorityQueue = () => api.get('/priority/queue');
export const getZoneDetail = (station) => api.get(`/priority/zone/${station}`);

// Units
export const getUnits = () => api.get('/units');
export const dispatchUnit = (id, current_zone) => api.patch(`/units/${id}/dispatch`, { current_zone });
export const freeUnit = (id) => api.patch(`/units/${id}/free`);

// Dispatch
export const getDispatchHistory = () => api.get('/dispatch/history');

// Forecast
export const getForecasts = () => api.get('/forecast/tomorrow');
export const getEvents = () => api.get('/forecast/events');

// Alerts
export const getAlerts = () => api.get('/alerts');
export const ackAlert = (id) => api.patch(`/alerts/${id}/ack`);

export default api;
