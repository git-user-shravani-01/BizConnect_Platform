const express = require("express");

const router = express.Router();

const { sendUserOTP, verifyUserOTP } = require("../controllers/otp.controller");

router.post("/send", sendUserOTP);

router.post("/verify", verifyUserOTP);

module.exports = router;
