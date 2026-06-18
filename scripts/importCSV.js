const csv = require('csv-parser');
const fs = require('fs');
const mongoose = require('mongoose');
require('dotenv').config();
const Violation = require('../src/models/Violation');

const BATCH_SIZE = 500;
const FILE_PATH = process.argv[2]; // node scripts/importCSV.js ./data/violations.csv

if (!FILE_PATH) {
  console.error('Usage: node scripts/importCSV.js <path-to-csv>');
  process.exit(1);
}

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

async function run() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  await mongoose.connect(uri);
  console.log('Connected to Atlas');

  // Clear existing violations before fresh import
  await Violation.deleteMany({});
  console.log('Cleared existing violations');

  let batch = [];
  let total = 0, skipped = 0, inserted = 0;

  const stream = fs.createReadStream(FILE_PATH).pipe(csv());

  for await (const row of stream) {
    total++;

    // Skip non-approved
    const validation = row.validation_status?.toLowerCase()?.trim();
    if (validation !== 'approved') { skipped++; continue; }

    const lat = parseFloat(row.latitude);
    const lng = parseFloat(row.longitude);
    if (isNaN(lat) || isNaN(lng) || !isValidCoord(lat, lng)) { skipped++; continue; }

    const created_d = new Date(row.created_datetime);
    if (isNaN(created_d.getTime())) { skipped++; continue; }

    // Use updated_vehicle_type if present, else vehicle_type
    const vType = (row.updated_vehicle_type && row.updated_vehicle_type !== 'NULL') 
      ? row.updated_vehicle_type 
      : row.vehicle_type;
      
    const jName = row.junction_name || 'No Junction';

    const cis = computeCIS(vType, jName, created_d);

    batch.push({
      violation_id: row.id,
      latitude: lat,
      longitude: lng,
      location: row.location,
      junction_name: jName,
      created_d: created_d,
      vehicle_type: vType,
      vehicle_number: row.updated_vehicle_number && row.updated_vehicle_number !== 'NULL' ? row.updated_vehicle_number : row.vehicle_number,
      violation_1: row.violation_type,
      offence_code: row.offence_code,
      police_station: row.police_station,
      validation: validation,
      cis_score: cis,
      cluster_id: -1  // will be computed after import
    });

    if (batch.length >= BATCH_SIZE) {
      try {
        await Violation.insertMany(batch, { ordered: false });
        inserted += batch.length;
      } catch (err) {
        inserted += err.insertedDocs ? err.insertedDocs.length : 0;
      }
      batch = [];
      if (inserted % 10000 === 0 || inserted % 10000 < BATCH_SIZE) console.log(`Inserted ${inserted} | Skipped ${skipped} | Total processed ${total}`);
    }
  }

  // Insert remaining
  if (batch.length > 0) {
    try {
      await Violation.insertMany(batch, { ordered: false });
      inserted += batch.length;
    } catch (err) {
      inserted += err.insertedDocs ? err.insertedDocs.length : 0;
    }
  }

  console.log(`\nIMPORT COMPLETE`);
  console.log(`Total rows: ${total}`);
  console.log(`Inserted: ${inserted}`);
  console.log(`Skipped: ${skipped}`);

  await mongoose.disconnect();
}

run().catch(err => { console.error(err); process.exit(1); });
