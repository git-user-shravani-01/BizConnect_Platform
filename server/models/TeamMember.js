const mongoose = require("mongoose");

const teamMemberSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      default: null,
    },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    role: {
      type: String,
      enum: [
        "Owner",
        "Admin",
        "Manager",
        "Editor",
        "Sales Executive",
        "Support",
        "Accountant",
      ],
      required: true,
    },
    department: {
      type: String,
      enum: [
        "Management",
        "Operations",
        "Sales",
        "Marketing",
        "Customer Support",
        "Accounts",
        "",
      ],
      default: "",
    },
    status: {
      type: String,
      enum: ["Active", "Inactive", "Pending"],
      default: "Pending",
    },
    lastActive: { type: String, default: "Invitation sent" },
  },
  { timestamps: true },
);

module.exports = mongoose.model("TeamMember", teamMemberSchema);
