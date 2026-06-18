const express = require('express');
const router = express.Router();
const Alert = require('../models/Alert');

// GET /api/alerts
router.get('/', async (req, res) => {
  try {
    const alerts = await Alert.find({ acknowledged: false }).sort({ created_at: -1 });
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/alerts/:id/ack
router.patch('/:id/ack', async (req, res) => {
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

// POST /api/alerts/generate
router.post('/generate', async (req, res) => {
  try {
    const dummyAlerts = [
      {
        type: "critical",
        zone: "Koramangala",
        message: "Generated: TANKER breakdown blocking Sony World Signal. CIS 0.95.",
        cis_score: 0.95,
        created_at: new Date(),
        acknowledged: false
      },
      {
        type: "critical",
        zone: "Bellandur",
        message: "Generated: Sudden spike in NO PARK violations near RMZ Ecospace. CIS 0.88.",
        cis_score: 0.88,
        created_at: new Date(),
        acknowledged: false
      },
      {
        type: "critical",
        zone: "HSR Layout",
        message: "Generated: Multiple WRONG way driving reports on 27th Main. Potential bottleneck. CIS 0.90.",
        cis_score: 0.90,
        created_at: new Date(),
        acknowledged: false
      }
    ];
    
    const saved = await Alert.insertMany(dummyAlerts);
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
