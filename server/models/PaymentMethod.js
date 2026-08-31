const mongoose = require("mongoose");

const paymentMethodSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      default: null,
    },
    type: {
      type: String,
      enum: ["Visa", "Mastercard", "UPI", "Other"],
      default: "Visa",
    },
    label: { type: String, required: true },
    last4: { type: String, default: "" },
    expiry: { type: String, default: "" },
    primary: { type: Boolean, default: false },
  },
  { timestamps: true },
);

module.exports = mongoose.model("PaymentMethod", paymentMethodSchema);
