const express = require("express");
const router = express.Router();
const { getAllSpots } = require("../controllers/spotsController");

// GET /api/spots
router.get("/", getAllSpots);

module.exports = router;
