const express = require('express');
const router = express.Router();

// GET /api/forecast/tomorrow
router.get('/tomorrow', (req, res) => {
  try {
    const dummyHotspots = [
      {
        zone: "Koramangala",
        predicted_hour: "08:00-09:00",
        severity: "high",
        confidence: 0.85,
        predicted_count: 28,
        reason: "Monday morning peak"
      },
      {
        zone: "Silk Board Junction",
        predicted_hour: "18:00-19:00",
        severity: "high",
        confidence: 0.92,
        predicted_count: 35,
        reason: "Evening tech park exit traffic"
      },
      {
        zone: "HSR Layout",
        predicted_hour: "10:00-11:00",
        severity: "medium",
        confidence: 0.72,
        predicted_count: 15,
        reason: "Commercial deliveries"
      },
      {
        zone: "Shivaji Nagar",
        predicted_hour: "12:00-13:00",
        severity: "medium",
        confidence: 0.65,
        predicted_count: 18,
        reason: "Lunch hour market rush"
      },
      {
        zone: "Bellandur",
        predicted_hour: "17:00-18:00",
        severity: "high",
        confidence: 0.88,
        predicted_count: 30,
        reason: "Outer Ring Road congestion"
      }
    ];
    res.json(dummyHotspots);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/forecast/events
router.get('/events', (req, res) => {
  try {
    const dummyEvents = [
      {
        event_name: "Tech Summit 2024",
        location: "Palace Grounds",
        date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // +2 days
        expected_severity: "high",
        zones_affected: ["Vasanth Nagar", "Shivaji Nagar"],
        recommended_units: 4
      },
      {
        event_name: "IPL Match (RCB vs CSK)",
        location: "Chinnaswamy Stadium",
        date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // +5 days
        expected_severity: "high",
        zones_affected: ["Shivaji Nagar", "Museum Road", "Queens Road"],
        recommended_units: 4
      },
      {
        event_name: "Marathon Setup",
        location: "Kanteerava Stadium",
        date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // +1 day
        expected_severity: "medium",
        zones_affected: ["Koramangala", "Richmond Circle"],
        recommended_units: 2
      }
    ];
    res.json(dummyEvents);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
