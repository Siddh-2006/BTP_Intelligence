const express = require('express');
const router = express.Router();
const Violation = require('../models/Violation');

const NodeCache = require('node-cache');
const heatmapCache = new NodeCache({ stdTTL: 300 }); // 5 min cache

// GET /api/violations/heatmap
router.get('/heatmap', async (req, res) => {
  try {
    const cached = heatmapCache.get('heatmap');
    if (cached) return res.json(cached);

    const agg = await Violation.aggregate([
      { $match: { validation: "approved" } },
      { $group: {
          _id: {
            lat: { $round: ["$latitude", 3] },
            lng: { $round: ["$longitude", 3] }
          },
          count: { $sum: 1 },
          avg_cis: { $avg: "$cis_score" },
          top_vehicle: { $first: "$vehicle_type" },
          cluster_id: { $first: "$cluster_id" }
      }},
      { $sort: { count: -1 } },
      { $limit: 2000 }
    ]);
    
    // Map _id to lat/lng for frontend
    const result = agg.map(r => ({
      lat: r._id.lat,
      lng: r._id.lng,
      count: r.count,
      avg_cis: r.avg_cis,
      top_vehicle_type: r.top_vehicle,
      cluster_id: r.cluster_id
    }));

    heatmapCache.set('heatmap', result);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/violations/hotspots
router.get('/hotspots', async (req, res) => {
  try {
    const results = await Violation.aggregate([
      { $match: { cluster_id: { $ne: -1 } } },
      {
        $group: {
          _id: "$cluster_id",
          count: { $sum: 1 },
          avg_cis: { $avg: "$cis_score" },
          center_lat: { $avg: "$latitude" },
          center_lng: { $avg: "$longitude" },
          stations: { $push: "$police_station" },
          vehicles: { $push: "$vehicle_type" }
        }
      },
      { $sort: { count: -1, avg_cis: -1 } },
      { $limit: 10 }
    ]);

    const formatted = results.map(r => {
      const getTop = arr => {
        const counts = {};
        let top = null, max = 0;
        arr.forEach(v => {
          counts[v] = (counts[v] || 0) + 1;
          if (counts[v] > max) { max = counts[v]; top = v; }
        });
        return top;
      };
      
      return {
        cluster_id: r._id,
        count: r.count,
        avg_cis: r.avg_cis,
        center_lat: r.center_lat,
        center_lng: r.center_lng,
        top_station: getTop(r.stations),
        top_vehicle: getTop(r.vehicles)
      };
    });

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/violations/stats
router.get('/stats', async (req, res) => {
  try {
    const total_violations = await Violation.countDocuments();
    
    const by_vehicle_type = await Violation.aggregate([
      { $group: { _id: "$vehicle_type", count: { $sum: 1 } } }
    ]);
    
    const by_station = await Violation.aggregate([
      { $group: { _id: "$police_station", count: { $sum: 1 } } }
    ]);

    const by_hour = await Violation.aggregate([
      { $group: { _id: { $hour: "$created_d" }, count: { $sum: 1 } } },
      { $sort: { "_id": 1 } }
    ]);
    const hourBucket = new Array(24).fill(0);
    by_hour.forEach(h => { if(h._id !== null) hourBucket[h._id] = h.count; });

    const by_day_of_week = await Violation.aggregate([
      { $group: { _id: { $dayOfWeek: "$created_d" }, count: { $sum: 1 } } },
      { $sort: { "_id": 1 } }
    ]);
    const dayBucket = new Array(7).fill(0);
    // dayOfWeek is 1-7 (Sun-Sat), map to 0-6 array
    by_day_of_week.forEach(d => { if(d._id !== null) dayBucket[d._id - 1] = d.count; });

    const avg_cis_result = await Violation.aggregate([
      { $group: { _id: null, avg_cis: { $avg: "$cis_score" } } }
    ]);
    const avg_cis = avg_cis_result.length > 0 ? avg_cis_result[0].avg_cis : 0;

    const total_tankers = await Violation.countDocuments({ vehicle_type: "TANKER" });

    res.json({
      total_violations,
      by_vehicle_type: by_vehicle_type.reduce((acc, curr) => ({ ...acc, [curr._id]: curr.count }), {}),
      by_station: by_station.reduce((acc, curr) => ({ ...acc, [curr._id]: curr.count }), {}),
      by_hour: hourBucket,
      by_day_of_week: dayBucket,
      avg_cis,
      total_tankers
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/violations/recent
router.get('/recent', async (req, res) => {
  try {
    const { station } = req.query;
    const filter = { validation: 'approved' };
    if (station) filter.police_station = station;

    const recent = await Violation.find(filter)
      .sort({ created_d: -1 })
      .limit(50);
      
    res.json(recent);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
