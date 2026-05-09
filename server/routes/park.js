const express = require("express");
const router = express.Router();
const { parkCar } = require("../controllers/parkController");

// POST /api/park
router.post("/", parkCar);

module.exports = router;
