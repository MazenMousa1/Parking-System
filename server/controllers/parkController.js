/**
 * Park Controller
 * POST /api/park — Parks a car in the first available spot
 *
 * Body: { plateNumber, entryTime, expectedExitTime }
 *   - plateNumber: string (e.g. "ABC-1234")
 *   - entryTime: ISO date string
 *   - expectedExitTime: ISO date string
 *
 * Returns: { car, spot } or { error: "Garage Full" }
 */
const { getPool, sql } = require("../db/connection");

async function parkCar(req, res) {
  try {
    const { plateNumber, entryTime, expectedExitTime } = req.body;

    // Validate required fields
    if (!plateNumber || !entryTime || !expectedExitTime) {
      return res.status(400).json({
        error: "Missing required fields: plateNumber, entryTime, expectedExitTime",
      });
    }

    const pool = await getPool();

    // Find the first available spot
    const spotResult = await pool.request().query(`
      SELECT TOP 1 id, spot_number, status
      FROM parking_spots
      WHERE status = 'available'
      ORDER BY id
    `);

    // Garage full check
    if (spotResult.recordset.length === 0) {
      return res.status(409).json({ error: "Garage Full" });
    }

    const spot = spotResult.recordset[0];

    // Update spot status to occupied
    await pool
      .request()
      .input("spotId", sql.Int, spot.id)
      .query("UPDATE parking_spots SET status = 'occupied' WHERE id = @spotId");

    // Insert parked car record
    const carResult = await pool
      .request()
      .input("plateNumber", sql.NVarChar(20), plateNumber)
      .input("entryTime", sql.DateTime, new Date(entryTime))
      .input("expectedExitTime", sql.DateTime, new Date(expectedExitTime))
      .input("spotId", sql.Int, spot.id)
      .query(`
        INSERT INTO parked_cars (plate_number, entry_time, expected_exit_time, spot_id, status)
        OUTPUT INSERTED.*
        VALUES (@plateNumber, @entryTime, @expectedExitTime, @spotId, 'parked')
      `);

    const car = carResult.recordset[0];

    res.status(201).json({
      car: {
        id: car.id,
        plateNumber: car.plate_number,
        entryTime: car.entry_time,
        expectedExitTime: car.expected_exit_time,
        spotId: car.spot_id,
        status: car.status,
      },
      spot: {
        id: spot.id,
        spotNumber: spot.spot_number,
        status: "occupied",
      },
    });
  } catch (err) {
    console.error("Error parking car:", err.message);
    res.status(500).json({ error: "Failed to park car" });
  }
}

module.exports = { parkCar };
