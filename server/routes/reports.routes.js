const express = require("express");
const {
  getReports,
  generateReport,
} = require("../controllers/reports.controller");

const router = express.Router();

router.get("/", getReports);
router.post("/generate", generateReport);

module.exports = router;
