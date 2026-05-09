/**
 * Database Initializer
 * Run this script to create tables and seed data programmatically.
 * Usage: npm run init-db
 */
const { getPool, sql } = require("./connection");

async function initializeDatabase() {
  try {
    const pool = await getPool();

    // Create parking_spots table
    await pool.request().query(`
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='parking_spots' AND xtype='U')
      BEGIN
        CREATE TABLE parking_spots (
          id              INT IDENTITY(1,1) PRIMARY KEY,
          spot_number     NVARCHAR(10)   NOT NULL,
          status          NVARCHAR(20)   NOT NULL DEFAULT 'available'
        );
      END
    `);
    console.log("✅ Table 'parking_spots' ready");

    // Create parked_cars table
    await pool.request().query(`
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='parked_cars' AND xtype='U')
      BEGIN
        CREATE TABLE parked_cars (
          id                  INT IDENTITY(1,1) PRIMARY KEY,
          plate_number        NVARCHAR(20)   NOT NULL,
          entry_time          DATETIME       NOT NULL,
          expected_exit_time  DATETIME       NOT NULL,
          spot_id             INT            NOT NULL,
          status              NVARCHAR(20)   NOT NULL DEFAULT 'parked',
          FOREIGN KEY (spot_id) REFERENCES parking_spots(id)
        );
      END
    `);
    console.log("✅ Table 'parked_cars' ready");

    // Seed 59 parking spots if table is empty
    const countResult = await pool
      .request()
      .query("SELECT COUNT(*) AS cnt FROM parking_spots");

    if (countResult.recordset[0].cnt === 0) {
      const values = [];
      for (let i = 1; i <= 59; i++) {
        values.push(`('S-${i}', 'available')`);
      }
      await pool.request().query(`
        INSERT INTO parking_spots (spot_number, status) VALUES ${values.join(", ")}
      `);
      console.log("✅ Seeded 59 parking spots (S-1 through S-59)");
    } else {
      console.log("ℹ️  Parking spots already exist, skipping seed");
    }

    console.log("\n🎉 Database initialization complete!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Database initialization failed:", err.message);
    process.exit(1);
  }
}

initializeDatabase();
