const express = require("express");
const router = express.Router();
const { exitCar } = require("../controllers/exitController");

// POST /api/exit/:id
router.post("/:id", exitCar);

module.exports = router;
