# ParkSentinel 🚦

ParkSentinel is a premium, real-time intelligence dashboard developed for the Bengaluru Traffic Police (BTP). It provides live operational mapping, AI-driven hotspot forecasting, robust dispatch tracking, and data deep-dives to revolutionize urban traffic enforcement.

## Tech Stack
- **Backend**: Node.js, Express, Mongoose (MongoDB Atlas)
- **Frontend**: React, React Router, Recharts, React-Leaflet
- **Data Integration**: Multer + CSV-Parser for bulk violation imports

## Quick Start

### 1. Setup Backend
1. Open the `d:\Simulation_BTP_Flipkart` directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create your MongoDB Atlas cluster and get the connection string.
4. Open `.env` and paste your string:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/parksentinel?retryWrites=true&w=majority
   PORT=5000
   ```
5. Run the server:
   ```bash
   npm run dev
   ```

### 2. Import Real CSV Dataset
You can import the 298k row dataset directly via the command line, which will also automatically run the clustering algorithms and generate DB indexes!

```bash
npm run setup ./data/violations.csv
```

Alternatively, launch the frontend and upload the CSV file via the **Settings** page UI.

### 3. Setup Frontend
1. Navigate to the UI folder:
   ```bash
   cd parksentinel-ui
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the React app:
   ```bash
   npm start
   ```

## Key Features
- **Live Ops Mapping**: Watch violations render in real-time on a dark CARTO leaflet map.
- **AI Forecasting**: Predictive algorithms suggest pre-positioning patrol units.
- **Mobile Cop View**: Dedicated mobile-first interface (`/cop`) for field officers to log violations with GPS coordinates and clear assignments.
- **Analytics Engine**: Deep dive into CIS (Criticality Index Score) distributions, vehicle typologies, and hourly trends.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/violations/heatmap` | Aggregated hex-grid data |
| GET | `/api/violations/stats` | KPI counters and charting distributions |
| POST | `/api/import/violations` | Multipart upload for bulk CSV parsing |
| GET | `/api/import/status` | DB sanity check for total uploaded rows |
| GET | `/api/dispatch/active` | Real-time active patrol tracking |
| PATCH | `/api/dispatch/:id/clear` | Mark a zone as resolved |
| GET | `/api/alerts` | System notifications |
