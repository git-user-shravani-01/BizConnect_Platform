const express = require("express");

const controller = require("../controllers/order.controller");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", controller.createOrder);

router.get("/my-orders", authMiddleware, controller.getMyOrders);

module.exports = router;
