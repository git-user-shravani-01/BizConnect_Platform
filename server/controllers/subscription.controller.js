const Subscription = require("../models/Subscription");
const Invoice = require("../models/Invoice");
const PaymentMethod = require("../models/PaymentMethod");

const getBusinessId = (req) => req.user?.id || req.body?.business || null;

const calculateBilling = (amount) => {
  const planAmount = Number(amount || 0);
  const gst = Number((planAmount * 0.18).toFixed(2));
  return {
    planAmount,
    gst,
    totalAmount: Number((planAmount + gst).toFixed(2)),
  };
};

exports.getSubscription = async (req, res) => {
  try {
    const business = getBusinessId(req);
    let subscription = await Subscription.findOne({ business }).sort({
      createdAt: -1,
    });
    if (!subscription) {
      subscription = await Subscription.create({ business });
    }

    const billing = calculateBilling(subscription.planAmount);

    res.json({
      success: true,
      data: {
        subscription,
        billing,
        usage: subscription.usage,
        benefits: subscription.benefits,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getInvoices = async (req, res) => {
  try {
    const business = getBusinessId(req);
    const invoices = await Invoice.find({ business })
      .sort({ date: -1 })
      .limit(50);
    res.json({ success: true, data: invoices });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getPaymentMethods = async (req, res) => {
  try {
    const business = getBusinessId(req);
    const methods = await PaymentMethod.find({ business }).sort({
      primary: -1,
      createdAt: -1,
    });
    res.json({ success: true, data: methods });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateAutoRenew = async (req, res) => {
  try {
    const business = getBusinessId(req);
    const subscription = await Subscription.findOneAndUpdate(
      { business },
      { autoRenew: Boolean(req.body.autoRenew) },
      { new: true, upsert: true },
    );
    res.json({
      success: true,
      message: "Auto renewal updated",
      data: subscription,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.changePlan = async (req, res) => {
  try {
    const business = getBusinessId(req);
    const { planName = "Premium Plan", planAmount = 2499 } = req.body;
    const subscription = await Subscription.findOneAndUpdate(
      { business },
      { planName, planAmount, status: "Active" },
      { new: true, upsert: true },
    );
    res.json({
      success: true,
      message: "Plan changed successfully",
      data: subscription,
      billing: calculateBilling(planAmount),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.renew = async (req, res) => {
  try {
    const business = getBusinessId(req);
    const subscription = await Subscription.findOneAndUpdate(
      { business },
      {
        status: "Active",
        validTill: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
      { new: true, upsert: true },
    );
    const billing = calculateBilling(subscription.planAmount);
    const invoice = await Invoice.create({
      business,
      invoiceId: `INV-BC-${Date.now()}`,
      plan: subscription.planName,
      period: `${new Date().toLocaleDateString()} - ${subscription.validTill.toLocaleDateString()}`,
      amount: billing.totalAmount,
      status: "Paid",
    });
    res.json({
      success: true,
      message: "Subscription renewed successfully",
      data: { subscription, invoice, billing },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.addPaymentMethod = async (req, res) => {
  try {
    const business = getBusinessId(req);
    const method = await PaymentMethod.create({ ...req.body, business });
    res
      .status(201)
      .json({ success: true, message: "Payment method added", data: method });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deletePaymentMethod = async (req, res) => {
  try {
    const business = getBusinessId(req);
    const deleted = await PaymentMethod.findOneAndDelete({
      _id: req.params.id,
      business,
    });
    if (!deleted)
      return res
        .status(404)
        .json({ success: false, message: "Payment method not found" });
    res.json({ success: true, message: "Payment method deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
