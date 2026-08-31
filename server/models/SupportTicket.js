const mongoose = require("mongoose");

const supportMessageSchema = new mongoose.Schema(
  {
    senderName: { type: String, default: "Admin" },
    senderRole: { type: String, default: "admin" },
    message: { type: String, required: true, trim: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true },
);

const supportTicketSchema = new mongoose.Schema(
  {
    ticketId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    subject: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },

    requesterName: { type: String, required: true, trim: true },
    requesterEmail: { type: String, default: "", trim: true, lowercase: true },
    requesterType: {
      type: String,
      enum: ["User", "Business"],
      default: "User",
    },
    requesterLocation: { type: String, default: "" },

    category: {
      type: String,
      enum: [
        "Account & Profile",
        "Payments",
        "Technical Issue",
        "Plans & Pricing",
        "Promotions",
        "Verification",
        "Refunds",
        "Others",
      ],
      default: "Others",
    },
    priority: {
      type: String,
      enum: ["High", "Medium", "Low"],
      default: "Medium",
    },
    status: {
      type: String,
      enum: ["Open", "In Progress", "Pending", "Closed"],
      default: "Open",
      index: true,
    },
    channel: {
      type: String,
      enum: ["Web", "Email", "Mobile", "Phone"],
      default: "Web",
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    assignedToName: { type: String, default: "—" },

    firstResponseAt: { type: Date, default: null },
    resolvedAt: { type: Date, default: null },
    csat: { type: Number, min: 0, max: 5, default: null },

    messages: { type: [supportMessageSchema], default: [] },
  },
  { timestamps: true },
);

supportTicketSchema.index({ createdAt: -1 });
supportTicketSchema.index({ category: 1, status: 1 });

module.exports =
  mongoose.models.SupportTicket ||
  mongoose.model("SupportTicket", supportTicketSchema);
