/**
 * Next Exit Controller
 * GET /api/next-exit — Returns the parked car with the nearest expected exit time
 */
const { getPool } = require("../db/connection");

async function getNextExit(req, res) {
  try {
    const pool = await getPool();

    const result = await pool.request().query(`
      SELECT TOP 1 
        pc.id,
        pc.plate_number,
        pc.entry_time,
        pc.expected_exit_time,
        pc.spot_id,
        pc.status,
        ps.spot_number
      FROM parked_cars pc
      JOIN parking_spots ps ON pc.spot_id = ps.id
      WHERE pc.status = 'parked'
      ORDER BY pc.expected_exit_time ASC
    `);

    if (result.recordset.length === 0) {
      return res.json({ message: "No cars currently parked", car: null });
    }

    const car = result.recordset[0];

    res.json({
      car: {
        id: car.id,
        plateNumber: car.plate_number,
        entryTime: car.entry_time,
        expectedExitTime: car.expected_exit_time,
        spotId: car.spot_id,
        spotNumber: car.spot_number,
        status: car.status,
      },
    });
  } catch (err) {
    console.error("Error fetching next exit:", err.message);
    res.status(500).json({ error: "Failed to fetch next exit" });
  }
}

module.exports = { getNextExit };
