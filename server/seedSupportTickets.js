const mongoose = require("mongoose");
require("dotenv").config();

const connectDatabase = require("./config/db");
const SupportTicket = require("./models/SupportTicket");

const tickets = [
  {
    ticketId: "TKT-1001",
    subject: "Unable to update business profile",
    description:
      "Business owner is unable to save changes to the business profile.",
    requesterName: "Aarya Shilamkar",
    requesterEmail: "technova@gmail.com",
    requesterType: "Business",
    requesterLocation: "Mumbai, Maharashtra",
    category: "Account & Profile",
    priority: "High",
    status: "Open",
    channel: "Web",
  },
  {
    ticketId: "TKT-1002",
    subject: "Payment transaction issue",
    description:
      "User reported that the subscription payment was completed but the plan was not updated.",
    requesterName: "Rahul Patil",
    requesterEmail: "rahul@example.com",
    requesterType: "User",
    requesterLocation: "Pune, Maharashtra",
    category: "Payments",
    priority: "High",
    status: "In Progress",
    channel: "Web",
  },
  {
    ticketId: "TKT-1003",
    subject: "Account verification help",
    description:
      "User needs assistance with account verification.",
    requesterName: "Sneha Kulkarni",
    requesterEmail: "sneha@example.com",
    requesterType: "User",
    requesterLocation: "Mumbai, Maharashtra",
    category: "Verification",
    priority: "Medium",
    status: "Pending",
    channel: "Email",
  },
  {
    ticketId: "TKT-1004",
    subject: "Business listing not visible",
    description:
      "Business listing is not appearing correctly in search results.",
    requesterName: "TechNova Solutions",
    requesterEmail: "technova@gmail.com",
    requesterType: "Business",
    requesterLocation: "Mumbai, Maharashtra",
    category: "Technical Issue",
    priority: "Medium",
    status: "Open",
    channel: "Web",
  },
  {
    ticketId: "TKT-1005",
    subject: "Question about subscription plan",
    description:
      "User requested information about available plans and pricing.",
    requesterName: "Aditya Sharma",
    requesterEmail: "aditya@example.com",
    requesterType: "User",
    requesterLocation: "Nashik, Maharashtra",
    category: "Plans & Pricing",
    priority: "Low",
    status: "Closed",
    channel: "Phone",
  },
  {
    ticketId: "TKT-1006",
    subject: "Refund request",
    description:
      "Customer requested a refund for a recent subscription payment.",
    requesterName: "Priya Deshmukh",
    requesterEmail: "priya@example.com",
    requesterType: "User",
    requesterLocation: "Pune, Maharashtra",
    category: "Refunds",
    priority: "High",
    status: "In Progress",
    channel: "Email",
  },
  {
    ticketId: "TKT-1007",
    subject: "Promotion not appearing",
    description:
      "Business promotion was created successfully but is not visible publicly.",
    requesterName: "Bright Mart",
    requesterEmail: "brightmart@example.com",
    requesterType: "Business",
    requesterLocation: "Thane, Maharashtra",
    category: "Promotions",
    priority: "Medium",
    status: "Open",
    channel: "Web",
  },
  {
    ticketId: "TKT-1008",
    subject: "General support request",
    description:
      "Customer contacted support for general assistance.",
    requesterName: "Vivek Joshi",
    requesterEmail: "vivek@example.com",
    requesterType: "User",
    requesterLocation: "Nagpur, Maharashtra",
    category: "Others",
    priority: "Low",
    status: "Closed",
    channel: "Mobile",
  },
];

async function seedSupportTickets() {
  try {
    console.log("Connecting to database...");

    await connectDatabase();

    console.log("Database connected.");

    let inserted = 0;
    let skipped = 0;

    for (const ticket of tickets) {
      const existing = await SupportTicket.findOne({
        ticketId: ticket.ticketId,
      });

      if (existing) {
        skipped++;
        continue;
      }

      await SupportTicket.create(ticket);
      inserted++;

      console.log(`Created ${ticket.ticketId}`);
    }

    console.log("");
    console.log("=================================");
    console.log("SUPPORT TICKET SEED COMPLETE");
    console.log("=================================");
    console.log(`Inserted: ${inserted}`);
    console.log(`Skipped:  ${skipped}`);
    console.log(`Total:    ${tickets.length}`);
    console.log("=================================");

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("");
    console.error("SUPPORT SEED ERROR:");
    console.error(error);

    try {
      await mongoose.connection.close();
    } catch (closeError) {}

    process.exit(1);
  }
}

seedSupportTickets();