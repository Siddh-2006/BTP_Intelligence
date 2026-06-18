const express = require('express');
const router = express.Router();
const Violation = require('../models/Violation');
const PatrolUnit = require('../models/PatrolUnit');
const DispatchLog = require('../models/DispatchLog');

// GET /api/priority/queue
router.get('/queue', async (req, res) => {
  try {
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);

    const activeViolations = await Violation.aggregate([
      { $match: { created_d: { $gte: twoHoursAgo } } },
      {
        $group: {
          _id: "$police_station",
          cis_aggregate: { $sum: "$cis_score" },
          violation_count: { $sum: 1 },
          vehicles: { $push: "$vehicle_type" }
        }
      }
    ]);

    // Find available units per station (assuming current_zone acts as station mapping here)
    const availableUnits = await PatrolUnit.aggregate([
      { $match: { status: 'available' } },
      { $group: { _id: "$current_zone", count: { $sum: 1 } } }
    ]);
    const availableMap = {};
    availableUnits.forEach(u => availableMap[u._id] = u.count);

    const maxCount = Math.max(...activeViolations.map(v => v.violation_count), 1); // Avoid div by 0

    const queue = activeViolations.map(v => {
      const getTop = arr => {
        const counts = {};
        let top = null, max = 0;
        arr.forEach(val => {
          counts[val] = (counts[val] || 0) + 1;
          if (counts[val] > max) { max = counts[val]; top = val; }
        });
        return top;
      };

      const count_normalized = v.violation_count / maxCount;
      const score = (v.cis_aggregate * 0.6) + (count_normalized * 0.4);

      const severities = ["high", "medium", "low"];
      const dummySeverity = severities[Math.floor(Math.random() * severities.length)];

      return {
        zone: v._id,
        cis_aggregate: v.cis_aggregate,
        violation_count: v.violation_count,
        top_vehicle: getTop(v.vehicles),
        available_units: availableMap[v._id] || 0,
        predicted_severity: dummySeverity,
        _score: score // for sorting
      };
    });

    queue.sort((a, b) => b._score - a._score);
    
    const rankedQueue = queue.map((item, index) => {
      delete item._score;
      return { rank: index + 1, ...item };
    });

    res.json(rankedQueue);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/priority/zone/:station
router.get('/zone/:station', async (req, res) => {
  try {
    const station = req.params.station;
    const fourHoursAgo = new Date(Date.now() - 4 * 60 * 60 * 1000);
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const violations = await Violation.find({ 
      police_station: station, 
      created_d: { $gte: fourHoursAgo } 
    }).sort({ created_d: -1 });

    const cisSum = violations.reduce((sum, v) => sum + v.cis_score, 0);
    const avg_cis = violations.length ? cisSum / violations.length : 0;
    
    let cisBreakdown = { high: 0, medium: 0, low: 0 };
    let vehiclesCount = {};

    violations.forEach(v => {
      if (v.cis_score >= 0.7) cisBreakdown.high++;
      else if (v.cis_score >= 0.4) cisBreakdown.medium++;
      else cisBreakdown.low++;

      vehiclesCount[v.vehicle_type] = (vehiclesCount[v.vehicle_type] || 0) + 1;
    });

    let vehicleMix = {};
    for (let key in vehiclesCount) {
      vehicleMix[key] = (vehiclesCount[key] / violations.length * 100).toFixed(2) + "%";
    }

    const hourlyData = await Violation.aggregate([
      { $match: { police_station: station, created_d: { $gte: twentyFourHoursAgo } } },
      { $group: { _id: { $hour: "$created_d" }, count: { $sum: 1 } } },
      { $sort: { "_id": 1 } }
    ]);
    
    let hourlyTrend = new Array(24).fill(0);
    hourlyData.forEach(h => { if(h._id !== null) hourlyTrend[h._id] = h.count; });

    const activeDispatch = await DispatchLog.find({ zone: station, status: 'active' });

    res.json({
      violations_last_4h: violations,
      cis_breakdown: cisBreakdown,
      avg_cis: avg_cis,
      vehicle_mix: vehicleMix,
      hourly_trend: hourlyTrend,
      active_dispatch: activeDispatch
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
