require("dotenv").config();
const mongoose = require("mongoose");
const AdminNotification = require("./models/AdminNotification");

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected");

    await AdminNotification.deleteMany({});

    const notifications = [
      {
        notificationId: "ADMIN-NOTIF-001",
        title: "New Enquiry Received",
        message: "A new enquiry has been received from a customer.",
        audience: "Businesses",
        audienceFilter: "All Businesses",
        type: "Update",
        status: "Sent",
        sentAt: new Date(),
        sentTo: 120,
        delivered: 118,
        opened: 86,
        clicked: 42,
        failed: 2,
        createdBy: "Admin",
        metadata: { category: "enquiry" }
      },
      {
        notificationId: "ADMIN-NOTIF-002",
        title: "New Promotion Available",
        message: "Businesses can now create and manage promotional offers.",
        audience: "Businesses",
        audienceFilter: "All Businesses",
        type: "Promotion",
        status: "Sent",
        sentAt: new Date(Date.now() - 3600000),
        sentTo: 120,
        delivered: 119,
        opened: 91,
        clicked: 37,
        failed: 1,
        createdBy: "Admin",
        metadata: { category: "offer" }
      },
      {
        notificationId: "ADMIN-NOTIF-003",
        title: "Platform Update",
        message: "BizConnect has received a new platform update with improved performance.",
        audience: "Users & Businesses",
        audienceFilter: "All Users & Businesses",
        type: "Update",
        status: "Sent",
        sentAt: new Date(Date.now() - 7200000),
        sentTo: 350,
        delivered: 347,
        opened: 214,
        clicked: 74,
        failed: 3,
        createdBy: "Admin",
        metadata: { category: "update" }
      },
      {
        notificationId: "ADMIN-NOTIF-004",
        title: "Account Verification Reminder",
        message: "Please complete your account verification to access all BizConnect features.",
        audience: "Users",
        audienceFilter: "Unverified Users",
        type: "Reminder",
        status: "Sent",
        sentAt: new Date(Date.now() - 10800000),
        sentTo: 85,
        delivered: 84,
        opened: 56,
        clicked: 21,
        failed: 1,
        createdBy: "Admin",
        metadata: { category: "account" }
      },
      {
        notificationId: "ADMIN-NOTIF-005",
        title: "System Maintenance Notice",
        message: "Scheduled system maintenance will improve platform reliability and performance.",
        audience: "Users & Businesses",
        audienceFilter: "All Users & Businesses",
        type: "Alert",
        status: "Sent",
        sentAt: new Date(Date.now() - 14400000),
        sentTo: 350,
        delivered: 348,
        opened: 201,
        clicked: 32,
        failed: 2,
        createdBy: "Admin",
        metadata: { category: "system" }
      }
    ];

    const inserted = await AdminNotification.insertMany(notifications);

    console.log(`Inserted ${inserted.length} notifications`);
    console.log("Done");
    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error);
    process.exit(1);
  }
}

seed();
