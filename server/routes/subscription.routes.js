const express = require("express");
const router = express.Router();
const controller = require("../controllers/subscription.controller");

router.get("/", controller.getSubscription);
router.get("/invoices", controller.getInvoices);
router.get("/payment-methods", controller.getPaymentMethods);
router.put("/auto-renew", controller.updateAutoRenew);
router.post("/change-plan", controller.changePlan);
router.post("/renew", controller.renew);
router.post("/payment-methods", controller.addPaymentMethod);
router.delete("/payment-methods/:id", controller.deletePaymentMethod);

module.exports = router;
