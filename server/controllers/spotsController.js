/**
 * Spots Controller
 * GET /api/spots — Returns all 59 parking spots with their status
 */
const { getPool } = require("../db/connection");

async function getAllSpots(req, res) {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT id, spot_number, status 
      FROM parking_spots 
      ORDER BY id
    `);
    res.json(result.recordset);
  } catch (err) {
    console.error("Error fetching spots:", err.message);
    res.status(500).json({ error: "Failed to fetch parking spots" });
  }
}

module.exports = { getAllSpots };
