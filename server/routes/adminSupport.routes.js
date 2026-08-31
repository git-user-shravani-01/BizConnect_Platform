const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminOnly");

const {
  getSupportTickets,
  getSupportTicketById,
  createSupportTicket,
  updateSupportTicket,
  replySupportTicket,
  deleteSupportTicket,
} = require("../controllers/adminSupport.controller");

router.get("/", authMiddleware, adminOnly, getSupportTickets);
router.post("/", authMiddleware, adminOnly, createSupportTicket);
router.get("/:id", authMiddleware, adminOnly, getSupportTicketById);
router.patch("/:id", authMiddleware, adminOnly, updateSupportTicket);
router.post("/:id/reply", authMiddleware, adminOnly, replySupportTicket);
router.delete("/:id", authMiddleware, adminOnly, deleteSupportTicket);

module.exports = router;
