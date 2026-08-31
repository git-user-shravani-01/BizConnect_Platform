const express = require("express");

const router = express.Router();

const { getUserDashboard } = require("../controllers/userDashboard.controller");

// GET USER DASHBOARD
router.get("/", getUserDashboard);

module.exports = router;
