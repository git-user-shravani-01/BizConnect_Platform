const express = require("express");

const router = express.Router();

const { sendUserOTP, verifyUserOTP } = require("../controllers/otp.controller");

// Send OTP
router.post("/send", sendUserOTP);

// Verify OTP
router.post("/verify", verifyUserOTP);

module.exports = router;
