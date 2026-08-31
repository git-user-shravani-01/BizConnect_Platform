const mongoose = require("mongoose");

const adminPaymentTransactionSchema = new mongoose.Schema(
  {
    transactionId: { type: String, unique: true, index: true },
    customerName: { type: String, required: true, trim: true },
    customerType: {
      type: String,
      enum: ["Business", "User"],
      default: "Business",
    },
    location: { type: String, default: "India" },
    type: {
      type: String,
      enum: ["Subscription", "Plan Upgrade", "Add On", "Refund"],
      default: "Subscription",
      index: true,
    },
    plan: { type: String, default: "" },
    item: { type: String, default: "" },
    amount: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["Paid", "Pending", "Failed", "Refunded"],
      default: "Paid",
      index: true,
    },
    paymentMethod: { type: String, default: "Razorpay" },
    paymentDetail: { type: String, default: "" },
    date: { type: Date, default: Date.now, index: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

module.exports =
  mongoose.models.AdminPaymentTransaction ||
  mongoose.model("AdminPaymentTransaction", adminPaymentTransactionSchema);
