const mongoose = require("mongoose");

const invoiceSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      default: null,
    },
    invoiceId: { type: String, required: true, unique: true },
    date: { type: Date, default: Date.now },
    plan: { type: String, default: "Premium Plan" },
    period: { type: String, default: "" },
    amount: { type: Number, default: 2948.82 },
    status: { type: String, default: "Paid" },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Invoice", invoiceSchema);
