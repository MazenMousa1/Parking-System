const express = require("express");
const router = express.Router();
const { getNextExit } = require("../controllers/nextExitController");

// GET /api/next-exit
router.get("/", getNextExit);

module.exports = router;
