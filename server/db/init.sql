-- ===============================================
-- SMART PARKING SYSTEM — SQL Server Schema
-- Database: GarageSystem
-- ===============================================

-- Create the database if it doesn't exist
-- (Run this part manually or via SSMS if needed)
-- CREATE DATABASE GarageSystem;
-- GO
-- USE GarageSystem;
-- GO

-- -----------------------------------------------
-- Parking Spots Table
-- -----------------------------------------------
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='parking_spots' AND xtype='U')
BEGIN
    CREATE TABLE parking_spots (
        id              INT IDENTITY(1,1) PRIMARY KEY,
        spot_number     NVARCHAR(10)   NOT NULL,
        status          NVARCHAR(20)   NOT NULL DEFAULT 'available'
            CHECK (status IN ('available', 'occupied'))
    );
END
GO

-- -----------------------------------------------
-- Parked Cars Table
-- -----------------------------------------------
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='parked_cars' AND xtype='U')
BEGIN
    CREATE TABLE parked_cars (
        id                  INT IDENTITY(1,1) PRIMARY KEY,
        plate_number        NVARCHAR(20)   NOT NULL,
        entry_time          DATETIME       NOT NULL,
        expected_exit_time  DATETIME       NOT NULL,
        spot_id             INT            NOT NULL,
        status              NVARCHAR(20)   NOT NULL DEFAULT 'parked'
            CHECK (status IN ('parked', 'exited')),
        FOREIGN KEY (spot_id) REFERENCES parking_spots(id)
    );
END
GO

-- -----------------------------------------------
-- Seed 59 Parking Spots (S-1 through S-59)
-- Only inserts if the table is empty
-- -----------------------------------------------
IF NOT EXISTS (SELECT TOP 1 1 FROM parking_spots)
BEGIN
    INSERT INTO parking_spots (spot_number, status) VALUES
    ('S-1', 'available'), ('S-2', 'available'), ('S-3', 'available'),
    ('S-4', 'available'), ('S-5', 'available'), ('S-6', 'available'),
    ('S-7', 'available'), ('S-8', 'available'), ('S-9', 'available'),
    ('S-10', 'available'), ('S-11', 'available'), ('S-12', 'available'),
    ('S-13', 'available'), ('S-14', 'available'), ('S-15', 'available'),
    ('S-16', 'available'), ('S-17', 'available'), ('S-18', 'available'),
    ('S-19', 'available'), ('S-20', 'available'), ('S-21', 'available'),
    ('S-22', 'available'), ('S-23', 'available'), ('S-24', 'available'),
    ('S-25', 'available'), ('S-26', 'available'), ('S-27', 'available'),
    ('S-28', 'available'), ('S-29', 'available'), ('S-30', 'available'),
    ('S-31', 'available'), ('S-32', 'available'), ('S-33', 'available'),
    ('S-34', 'available'), ('S-35', 'available'), ('S-36', 'available'),
    ('S-37', 'available'), ('S-38', 'available'), ('S-39', 'available'),
    ('S-40', 'available'), ('S-41', 'available'), ('S-42', 'available'),
    ('S-43', 'available'), ('S-44', 'available'), ('S-45', 'available'),
    ('S-46', 'available'), ('S-47', 'available'), ('S-48', 'available'),
    ('S-49', 'available'), ('S-50', 'available'), ('S-51', 'available'),
    ('S-52', 'available'), ('S-53', 'available'), ('S-54', 'available'),
    ('S-55', 'available'), ('S-56', 'available'), ('S-57', 'available'),
    ('S-58', 'available'), ('S-59', 'available');
END
GO
