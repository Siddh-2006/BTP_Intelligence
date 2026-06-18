const express = require('express');
const router = express.Router();
const multer = require('multer');
const csv = require('csv-parser');
const stream = require('stream');
const mongoose = require('mongoose');
const Violation = require('../models/Violation');

const upload = multer({ storage: multer.memoryStorage() });

const vehicleWeights = {
  'TANKER': 1.0, 'PASSENGER': 0.85, 'MAXI-CAB': 0.7, 'CAR': 0.5, 'SCOOTER': 0.2
};

function computeCIS(vehicle_type, junction_name, created_d) {
  const vScore = vehicleWeights[vehicle_type?.toUpperCase()?.trim()] || 0.3;
  const jScore = (junction_name && junction_name.trim() !== 'No Junction') ? 1.0 : 0.2;
  const h = new Date(created_d).getHours();
  const tScore = ((h >= 7 && h <= 10) || (h >= 17 && h <= 21)) ? 1.0
               : (h >= 10 && h <= 17) ? 0.4 : 0.1;
  return parseFloat((0.35 * vScore + 0.30 * jScore + 0.35 * tScore).toFixed(4));
}

function isValidCoord(lat, lng) {
  return lat >= 12.7 && lat <= 13.2 && lng >= 77.3 && lng <= 77.9;
}

// POST /api/import/violations
router.post('/violations', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  let batch = [];
  let total = 0, skipped = 0, inserted = 0;
  
  const bufferStream = new stream.PassThrough();
  bufferStream.end(req.file.buffer);

  try {
    await Violation.deleteMany({}); // clear for fresh import

    bufferStream.pipe(csv())
      .on('data', (row) => {
        total++;
        
        const validation = row.validation?.toLowerCase()?.trim();
        if (validation !== 'approved') { skipped++; return; }

        const lat = parseFloat(row.latitude);
        const lng = parseFloat(row.longitude);
        if (isNaN(lat) || isNaN(lng) || !isValidCoord(lat, lng)) { skipped++; return; }

        const created_d = new Date(row.created_d);
        if (isNaN(created_d.getTime())) { skipped++; return; }

        const vehicle_type = row.vehicle_type?.toUpperCase()?.trim();
        const junction_name = row.junction_name?.trim() || 'No Junction';

        batch.push({
          violation_id: row.id || row.violation_id,
          latitude: lat,
          longitude: lng,
          location: row.location?.trim(),
          junction_name,
          created_d,
          vehicle_type,
          vehicle_number: row.vehicle_number?.trim(),
          violation_1: row.violation_1?.toUpperCase()?.trim(),
          offence_code: row.offence_code?.trim(),
          police_station: row.police_station?.trim(),
          validation: 'approved',
          cis_score: computeCIS(vehicle_type, junction_name, created_d),
          cluster_id: -1
        });
      })
      .on('end', async () => {
        try {
          if (batch.length > 0) {
            await Violation.insertMany(batch, { ordered: false });
            inserted += batch.length;
          }
          res.json({ success: true, total, inserted, skipped });
        } catch (err) {
          res.status(500).json({ error: 'Error inserting data', details: err.message });
        }
      });
  } catch (err) {
    res.status(500).json({ error: 'Import failed', details: err.message });
  }
});

// GET /api/import/status
router.get('/status', async (req, res) => {
  try {
    const total_violations = await Violation.countDocuments();
    const approved = await Violation.countDocuments({ validation: 'approved' });
    
    const [stats] = await Violation.aggregate([
      { $group: {
          _id: null,
          minDate: { $min: "$created_d" },
          maxDate: { $max: "$created_d" },
          avgCis: { $avg: "$cis_score" }
      }}
    ]);

    const stations = await Violation.distinct("police_station");
    const clustersArray = await Violation.distinct("cluster_id");
    const clusters = clustersArray.filter(c => c !== -1).length;

    res.json({
      total_violations,
      approved,
      date_range: stats ? { from: stats.minDate, to: stats.maxDate } : null,
      stations,
      clusters,
      avg_cis: stats ? stats.avgCis : 0,
      last_imported: stats ? stats.maxDate : null
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
