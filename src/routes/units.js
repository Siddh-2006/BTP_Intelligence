const express = require('express');
const router = express.Router();
const PatrolUnit = require('../models/PatrolUnit');
const DispatchLog = require('../models/DispatchLog');

// GET /api/units
router.get('/', async (req, res) => {
  try {
    const units = await PatrolUnit.find().sort({ unit_id: 1 });
    res.json(units);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/units/:id/dispatch
router.patch('/:id/dispatch', async (req, res) => {
  try {
    const { current_zone } = req.body;
    const estimated_free_at = new Date(Date.now() + 30 * 60 * 1000); // +30 mins
    
    const unit = await PatrolUnit.findOneAndUpdate(
      { unit_id: req.params.id },
      { 
        status: 'deployed',
        current_zone: current_zone || 'Unknown',
        deployed_at: new Date(),
        estimated_free_at: estimated_free_at
      },
      { new: true }
    );
    
    if (!unit) return res.status(404).json({ error: 'Unit not found' });
    res.json(unit);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/units/:id/free
router.patch('/:id/free', async (req, res) => {
  try {
    const unit = await PatrolUnit.findOneAndUpdate(
      { unit_id: req.params.id },
      { 
        status: 'available',
        current_zone: 'None', // clear zone or set to default
        estimated_free_at: null,
        deployed_at: null
      },
      { new: true }
    );
    
    if (!unit) return res.status(404).json({ error: 'Unit not found' });

    // Also clear active dispatch log for this unit if any
    await DispatchLog.updateMany(
      { unit_id: req.params.id, status: 'active' },
      { status: 'cleared', cleared_at: new Date() }
    );

    res.json(unit);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/units/:id/returning
router.patch('/:id/returning', async (req, res) => {
  try {
    const unit = await PatrolUnit.findOneAndUpdate(
      { unit_id: req.params.id },
      { status: 'returning' },
      { new: true }
    );
    
    if (!unit) return res.status(404).json({ error: 'Unit not found' });
    res.json(unit);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
