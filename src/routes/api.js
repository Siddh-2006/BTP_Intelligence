const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

// ─── Models ───────────────────────────────────────────────────────────────────
const Violation  = require('../models/Violation');
const PatrolUnit = require('../models/PatrolUnit');
const DispatchLog = require('../models/DispatchLog');
const Alert      = require('../models/Alert');

// ─── Health Check ─────────────────────────────────────────────────────────────
/**
 * GET /api/health
 * Returns server status and MongoDB connection state.
 */
router.get('/health', (req, res) => {
  const stateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  const dbState = mongoose.connection.readyState;
  res.json({
    status: 'ok',
    db: stateMap[dbState] ?? 'unknown',
    timestamp: new Date().toISOString(),
    uptime_s: Math.floor(process.uptime()),
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// VIOLATIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * GET /api/violations
 * Query params: police_station, vehicle_type, cluster_id, from, to, limit, page
 */
router.get('/violations', async (req, res) => {
  try {
    const {
      police_station,
      vehicle_type,
      cluster_id,
      from,
      to,
      limit = 50,
      page = 1,
    } = req.query;

    const filter = {};
    if (police_station) filter.police_station = police_station;
    if (vehicle_type)   filter.vehicle_type   = vehicle_type;
    if (cluster_id !== undefined) filter.cluster_id = Number(cluster_id);
    if (from || to) {
      filter.created_d = {};
      if (from) filter.created_d.$gte = new Date(from);
      if (to)   filter.created_d.$lte = new Date(to);
    }

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Violation.countDocuments(filter);
    const data  = await Violation.find(filter)
      .sort({ created_d: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/violations/:id
 */
router.get('/violations/:id', async (req, res) => {
  try {
    const v = await Violation.findOne({ violation_id: req.params.id });
    if (!v) return res.status(404).json({ error: 'Violation not found' });
    res.json(v);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/violations
 */
router.post('/violations', async (req, res) => {
  try {
    const violation = new Violation(req.body);
    const saved = await violation.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * PATCH /api/violations/:id/validate
 * Body: { validation: "approved" | "rejected" | "null" }
 */
router.patch('/violations/:id/validate', async (req, res) => {
  try {
    const { validation } = req.body;
    const v = await Violation.findOneAndUpdate(
      { violation_id: req.params.id },
      { validation },
      { new: true, runValidators: true }
    );
    if (!v) return res.status(404).json({ error: 'Violation not found' });
    res.json(v);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * GET /api/violations/stats/summary
 * Returns aggregated stats per police_station
 */
router.get('/violations/stats/summary', async (req, res) => {
  try {
    const stats = await Violation.aggregate([
      {
        $group: {
          _id: '$police_station',
          total: { $sum: 1 },
          avg_cis: { $avg: '$cis_score' },
          max_cis: { $max: '$cis_score' },
          approved: {
            $sum: { $cond: [{ $eq: ['$validation', 'approved'] }, 1, 0] },
          },
          rejected: {
            $sum: { $cond: [{ $eq: ['$validation', 'rejected'] }, 1, 0] },
          },
        },
      },
      { $sort: { total: -1 } },
    ]);
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// PATROL UNITS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * GET /api/patrol-units
 */
router.get('/patrol-units', async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status) filter.status = status;
    const units = await PatrolUnit.find(filter).sort({ unit_id: 1 });
    res.json(units);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/patrol-units/:unit_id
 */
router.get('/patrol-units/:unit_id', async (req, res) => {
  try {
    const unit = await PatrolUnit.findOne({ unit_id: req.params.unit_id });
    if (!unit) return res.status(404).json({ error: 'Patrol unit not found' });
    res.json(unit);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * PATCH /api/patrol-units/:unit_id/status
 * Body: { status, current_zone, deployed_at, estimated_free_at }
 */
router.patch('/patrol-units/:unit_id/status', async (req, res) => {
  try {
    const unit = await PatrolUnit.findOneAndUpdate(
      { unit_id: req.params.unit_id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!unit) return res.status(404).json({ error: 'Patrol unit not found' });
    res.json(unit);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// DISPATCH LOGS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * GET /api/dispatch-logs
 * Query params: zone, status, unit_id, limit, page
 */
router.get('/dispatch-logs', async (req, res) => {
  try {
    const { zone, status, unit_id, limit = 30, page = 1 } = req.query;
    const filter = {};
    if (zone)    filter.zone    = zone;
    if (status)  filter.status  = status;
    if (unit_id) filter.unit_id = unit_id;

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await DispatchLog.countDocuments(filter);
    const data  = await DispatchLog.find(filter)
      .sort({ dispatched_at: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({ total, page: Number(page), pages: Math.ceil(total / Number(limit)), data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/dispatch-logs
 */
router.post('/dispatch-logs', async (req, res) => {
  try {
    const log = new DispatchLog(req.body);
    const saved = await log.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * PATCH /api/dispatch-logs/:id/clear
 */
router.patch('/dispatch-logs/:id/clear', async (req, res) => {
  try {
    const log = await DispatchLog.findByIdAndUpdate(
      req.params.id,
      { status: 'cleared', cleared_at: new Date() },
      { new: true }
    );
    if (!log) return res.status(404).json({ error: 'Dispatch log not found' });
    res.json(log);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// ALERTS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * GET /api/alerts
 * Query params: type, zone, acknowledged, limit, page
 */
router.get('/alerts', async (req, res) => {
  try {
    const { type, zone, acknowledged, limit = 20, page = 1 } = req.query;
    const filter = {};
    if (type)  filter.type = type;
    if (zone)  filter.zone = zone;
    if (acknowledged !== undefined) filter.acknowledged = acknowledged === 'true';

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Alert.countDocuments(filter);
    const data  = await Alert.find(filter)
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({ total, page: Number(page), pages: Math.ceil(total / Number(limit)), data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/alerts
 */
router.post('/alerts', async (req, res) => {
  try {
    const alert = new Alert(req.body);
    const saved = await alert.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * PATCH /api/alerts/:id/acknowledge
 */
router.patch('/alerts/:id/acknowledge', async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(
      req.params.id,
      { acknowledged: true },
      { new: true }
    );
    if (!alert) return res.status(404).json({ error: 'Alert not found' });
    res.json(alert);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
