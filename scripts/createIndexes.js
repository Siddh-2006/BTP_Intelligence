const mongoose = require('mongoose');
require('dotenv').config();
const Violation = require('../src/models/Violation');

async function run() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  await mongoose.connect(uri);
  
  await Violation.collection.createIndex({ latitude: 1, longitude: 1 });
  await Violation.collection.createIndex({ police_station: 1, created_d: -1 });
  await Violation.collection.createIndex({ cluster_id: 1 });
  await Violation.collection.createIndex({ cis_score: -1 });
  await Violation.collection.createIndex({ created_d: -1 });
  await Violation.collection.createIndex({ vehicle_type: 1 });

  console.log('All indexes created');
  await mongoose.disconnect();
}

run().catch(console.error);
