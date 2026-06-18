const express = require('express');
const router = express.Router();
const DispatchLog = require('../models/DispatchLog');

// POST /api/dispatch
router.post('/', async (req, res) => {
  try {
    const { unit_id, zone, cis_score, sms_text } = req.body;
    
    const log = new DispatchLog({
      unit_id,
      zone,
      cis_at_dispatch: cis_score || 0,
      sms_text: sms_text || '',
      sms_sent: !!sms_text,
      status: 'active'
    });
    
    const saved = await log.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/dispatch/active
router.get('/active', async (req, res) => {
  try {
    const logs = await DispatchLog.find({ status: 'active' }).sort({ dispatched_at: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/dispatch/history
router.get('/history', async (req, res) => {
  try {
    const logs = await DispatchLog.find()
      .sort({ dispatched_at: -1 })
      .limit(30);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/dispatch/:id/clear
router.patch('/:id/clear', async (req, res) => {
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

module.exports = router;
