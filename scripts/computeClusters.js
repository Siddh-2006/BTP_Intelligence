const mongoose = require('mongoose');
require('dotenv').config();
const Violation = require('../src/models/Violation');

async function run() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  await mongoose.connect(uri);
  console.log('Connected');

  // Fetch only lat/lng/_id (lean for speed)
  console.log('Fetching violations...');
  const violations = await Violation.find({}, '_id latitude longitude').lean();
  console.log(`Loaded ${violations.length} violations`);

  // Grid-based clustering: round to 3 decimal places (~111m cells)
  const grid = {};
  for (const v of violations) {
    const key = `${v.latitude.toFixed(3)}_${v.longitude.toFixed(3)}`;
    if (!grid[key]) grid[key] = [];
    grid[key].push(v._id);
  }

  // Sort cells by count descending, assign cluster IDs
  const cells = Object.entries(grid).sort((a, b) => b[1].length - a[1].length);
  
  const bulkOps = [];
  let clusterId = 0;

  for (const [key, ids] of cells) {
    const assignedId = ids.length >= 8 ? clusterId++ : -1;
    for (const id of ids) {
      bulkOps.push({
        updateOne: { filter: { _id: id }, update: { $set: { cluster_id: assignedId } } }
      });
    }
  }

  // Execute in batches of 1000
  console.log(`Running ${bulkOps.length} updates...`);
  for (let i = 0; i < bulkOps.length; i += 1000) {
    await Violation.bulkWrite(bulkOps.slice(i, i + 1000));
    if (i % 50000 === 0) console.log(`Updated ${i}/${bulkOps.length}`);
  }

  console.log(`Clustering done. ${clusterId} clusters created.`);
  await mongoose.disconnect();
}

run().catch(err => { console.error(err); process.exit(1); });
