/**
 * Smart Parking System — Express Server
 * Entry point for the backend API
 */
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { getPool } = require("./db/connection");

// Import routes
const spotsRoutes = require("./routes/spots");
const parkRoutes = require("./routes/park");
const exitRoutes = require("./routes/exit");
const nextExitRoutes = require("./routes/nextExit");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/spots", spotsRoutes);
app.use("/api/park", parkRoutes);
app.use("/api/exit", exitRoutes);
app.use("/api/next-exit", nextExitRoutes);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Start server after connecting to DB
async function start() {
  try {
    await getPool();
    app.listen(PORT, () => {
      console.log(`🚗 Smart Parking API running on http://localhost:${PORT}`);
      console.log(`   Endpoints:`);
      console.log(`   GET  /api/spots       — All parking spots`);
      console.log(`   POST /api/park        — Park a car`);
      console.log(`   POST /api/exit/:id    — Exit a car`);
      console.log(`   GET  /api/next-exit   — Next car to exit`);
      console.log(`   GET  /api/health      — Health check`);
    });
  } catch (err) {
    console.error("❌ Failed to start server:", err.message);
    process.exit(1);
  }
}

start();
