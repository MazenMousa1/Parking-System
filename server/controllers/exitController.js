/**
 * Exit Controller
 * POST /api/exit/:id — Exits a car by its parked_cars id
 *
 * - Updates car status to 'exited'
 * - Frees the parking spot back to 'available'
 */
const { getPool, sql } = require("../db/connection");

async function exitCar(req, res) {
  try {
    const carId = parseInt(req.params.id);

    if (isNaN(carId)) {
      return res.status(400).json({ error: "Invalid car ID" });
    }

    const pool = await getPool();

    // Find the parked car
    const carResult = await pool
      .request()
      .input("carId", sql.Int, carId)
      .query("SELECT * FROM parked_cars WHERE id = @carId AND status = 'parked'");

    if (carResult.recordset.length === 0) {
      return res.status(404).json({ error: "Car not found or already exited" });
    }

    const car = carResult.recordset[0];

    // Update car status to exited
    await pool
      .request()
      .input("carId", sql.Int, carId)
      .query("UPDATE parked_cars SET status = 'exited' WHERE id = @carId");

    // Free the parking spot
    await pool
      .request()
      .input("spotId", sql.Int, car.spot_id)
      .query("UPDATE parking_spots SET status = 'available' WHERE id = @spotId");

    // Get the updated spot info
    const spotResult = await pool
      .request()
      .input("spotId", sql.Int, car.spot_id)
      .query("SELECT * FROM parking_spots WHERE id = @spotId");

    const spot = spotResult.recordset[0];

    res.json({
      message: "Car exited successfully",
      car: {
        id: car.id,
        plateNumber: car.plate_number,
        entryTime: car.entry_time,
        expectedExitTime: car.expected_exit_time,
        spotId: car.spot_id,
        status: "exited",
      },
      spot: {
        id: spot.id,
        spotNumber: spot.spot_number,
        status: "available",
      },
    });
  } catch (err) {
    console.error("Error exiting car:", err.message);
    res.status(500).json({ error: "Failed to exit car" });
  }
}

module.exports = { exitCar };
