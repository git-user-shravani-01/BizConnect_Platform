const SupportTicket = require("../models/SupportTicket");
const User = require("../models/User");

const ALLOWED_STATUS = ["Open", "In Progress", "Pending", "Closed"];
const ALLOWED_PRIORITY = ["High", "Medium", "Low"];
const ALLOWED_CHANNELS = ["Web", "Email", "Mobile", "Phone"];
const ALLOWED_CATEGORIES = [
  "Account & Profile",
  "Payments",
  "Technical Issue",
  "Plans & Pricing",
  "Promotions",
  "Verification",
  "Refunds",
  "Others",
];

function clean(value) {
  return String(value ?? "").trim();
}

function getAdminName(req) {
  return req.user?.fullName || req.user?.name || req.user?.email || "Admin";
}

async function makeTicketId() {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const value = `SUP-${Math.floor(100000 + Math.random() * 900000)}`;
    const exists = await SupportTicket.exists({ ticketId: value });
    if (!exists) return value;
  }
  return `SUP-${Date.now().toString().slice(-8)}`;
}

function normalizeTicket(ticket) {
  const item =
    typeof ticket.toObject === "function" ? ticket.toObject() : ticket;

  return {
    ...item,
    id: item._id,
    ticketId: item.ticketId,
    subject: item.subject,
    requesterName: item.requesterName,
    requesterLocation: item.requesterLocation || "",
    requesterType: item.requesterType,
    category: item.category,
    priority: item.priority,
    status: item.status,
    assignedToName: item.assignedToName || "—",
    assignedTo: item.assignedToName || "—",
    channel: item.channel,
    messages: item.messages || [],
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

function getRangeStart(range) {
  const days = {
    "7d": 7,
    "30d": 30,
    "90d": 90,
  }[range];

  if (!days) return null;

  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

exports.getSupportTickets = async (req, res) => {
  try {
    const {
      search = "",
      category = "",
      priority = "",
      channel = "",
      status = "",
      range = "",
      page = 1,
      limit = 8,
    } = req.query;

    const currentPage = Math.max(Number(page) || 1, 1);
    const pageLimit = Math.min(Math.max(Number(limit) || 8, 1), 100);

    const query = {};

    if (clean(search)) {
      const regex = new RegExp(
        clean(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i",
      );
      query.$or = [
        { ticketId: regex },
        { subject: regex },
        { requesterName: regex },
        { requesterEmail: regex },
        { category: regex },
        { assignedToName: regex },
      ];
    }

    if (ALLOWED_CATEGORIES.includes(category)) query.category = category;
    if (ALLOWED_PRIORITY.includes(priority)) query.priority = priority;
    if (ALLOWED_CHANNELS.includes(channel)) query.channel = channel;
    if (ALLOWED_STATUS.includes(status)) query.status = status;

    const rangeStart = getRangeStart(range);
    if (rangeStart) {
      query.createdAt = { $gte: rangeStart };
    }

    const [total, rows] = await Promise.all([
      SupportTicket.countDocuments(query),
      SupportTicket.find(query)
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * pageLimit)
        .limit(pageLimit)
        .lean(),
    ]);

    const [
      totalAll,
      open,
      inProgress,
      pending,
      closed,
      csatRows,
      responseRows,
      resolutionRows,
      slaRows,
      categoryRows,
    ] = await Promise.all([
      SupportTicket.countDocuments({}),
      SupportTicket.countDocuments({ status: "Open" }),
      SupportTicket.countDocuments({ status: "In Progress" }),
      SupportTicket.countDocuments({ status: "Pending" }),
      SupportTicket.countDocuments({ status: "Closed" }),
      SupportTicket.find({ csat: { $ne: null } })
        .select("csat")
        .lean(),
      SupportTicket.find({
        firstResponseAt: { $ne: null },
      })
        .select("createdAt firstResponseAt")
        .lean(),
      SupportTicket.find({
        resolvedAt: { $ne: null },
      })
        .select("createdAt resolvedAt")
        .lean(),
      SupportTicket.find({
        firstResponseAt: { $ne: null },
      })
        .select("createdAt firstResponseAt")
        .lean(),
      SupportTicket.aggregate([
        { $group: { _id: "$category", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
    ]);

    const averageMinutes = (rows, endField) => {
      if (!rows.length) return 0;
      const totalMinutes = rows.reduce((sum, item) => {
        const start = new Date(item.createdAt).getTime();
        const end = new Date(item[endField]).getTime();
        if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) {
          return sum;
        }
        return sum + (end - start) / 60000;
      }, 0);
      return Math.round(totalMinutes / rows.length);
    };

    const csat =
      csatRows.length > 0
        ? Number(
            (
              csatRows.reduce((sum, item) => sum + Number(item.csat || 0), 0) /
              csatRows.length
            ).toFixed(1),
          )
        : 0;

    const responseMinutes = averageMinutes(responseRows, "firstResponseAt");
    const resolutionMinutes = averageMinutes(resolutionRows, "resolvedAt");

    let sla = 0;
    if (slaRows.length) {
      const within = slaRows.filter((item) => {
        const diff =
          (new Date(item.firstResponseAt).getTime() -
            new Date(item.createdAt).getTime()) /
          60000;
        return diff <= 240;
      }).length;
      sla = Math.round((within / slaRows.length) * 100);
    }

    return res.status(200).json({
      success: true,
      data: rows.map(normalizeTicket),
      stats: {
        total: totalAll,
        open,
        inProgress,
        pending,
        closed,
        csat,
        responseMinutes,
        resolutionMinutes,
        sla,
      },
      categories: categoryRows.map((item) => ({
        name: item._id || "Others",
        count: item.count,
      })),
      pagination: {
        total,
        page: currentPage,
        limit: pageLimit,
        totalPages: Math.max(Math.ceil(total / pageLimit), 1),
      },
    });
  } catch (error) {
    console.error("Admin Support GET Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load support tickets",
    });
  }
};

exports.getSupportTicketById = async (req, res) => {
  try {
    const ticket = await SupportTicket.findById(req.params.id).lean();

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Support ticket not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: normalizeTicket(ticket),
    });
  } catch (error) {
    console.error("Admin Support GET ONE Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load support ticket",
    });
  }
};

exports.createSupportTicket = async (req, res) => {
  try {
    const subject = clean(req.body.subject);
    const requesterName = clean(req.body.requesterName);

    if (!subject || !requesterName) {
      return res.status(400).json({
        success: false,
        message: "Subject and requester name are required",
      });
    }

    const category = ALLOWED_CATEGORIES.includes(req.body.category)
      ? req.body.category
      : "Others";

    const priority = ALLOWED_PRIORITY.includes(req.body.priority)
      ? req.body.priority
      : "Medium";

    const channel = ALLOWED_CHANNELS.includes(req.body.channel)
      ? req.body.channel
      : "Web";

    const requesterType =
      req.body.requesterType === "Business" ? "Business" : "User";

    const ticket = await SupportTicket.create({
      ticketId: await makeTicketId(),
      subject,
      description: clean(req.body.description),
      requesterName,
      requesterEmail: clean(req.body.requesterEmail).toLowerCase(),
      requesterType,
      requesterLocation: clean(req.body.requesterLocation),
      category,
      priority,
      channel,
      status: "Open",
      messages: clean(req.body.description)
        ? [
            {
              senderName: requesterName,
              senderRole: requesterType.toLowerCase(),
              message: clean(req.body.description),
            },
          ]
        : [],
    });

    return res.status(201).json({
      success: true,
      message: "Support ticket created successfully",
      data: normalizeTicket(ticket),
    });
  } catch (error) {
    console.error("Admin Support CREATE Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create support ticket",
    });
  }
};

exports.updateSupportTicket = async (req, res) => {
  try {
    const update = {};

    if (req.body.subject !== undefined) {
      const subject = clean(req.body.subject);
      if (!subject) {
        return res.status(400).json({
          success: false,
          message: "Subject cannot be empty",
        });
      }
      update.subject = subject;
    }

    if (req.body.description !== undefined) {
      update.description = clean(req.body.description);
    }

    if (req.body.category !== undefined) {
      if (!ALLOWED_CATEGORIES.includes(req.body.category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category",
        });
      }
      update.category = req.body.category;
    }

    if (req.body.priority !== undefined) {
      if (!ALLOWED_PRIORITY.includes(req.body.priority)) {
        return res.status(400).json({
          success: false,
          message: "Invalid priority",
        });
      }
      update.priority = req.body.priority;
    }

    if (req.body.channel !== undefined) {
      if (!ALLOWED_CHANNELS.includes(req.body.channel)) {
        return res.status(400).json({
          success: false,
          message: "Invalid channel",
        });
      }
      update.channel = req.body.channel;
    }

    if (req.body.status !== undefined) {
      if (!ALLOWED_STATUS.includes(req.body.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status",
        });
      }

      update.status = req.body.status;

      if (req.body.status === "Closed") {
        update.resolvedAt = new Date();
      } else {
        update.resolvedAt = null;
      }

      if (req.body.status === "In Progress" && !req.body.firstResponseAt) {
        update.firstResponseAt = new Date();
      }
    }

    if (req.body.assignedTo !== undefined) {
      if (!req.body.assignedTo) {
        update.assignedTo = null;
        update.assignedToName = "—";
      } else {
        const user = await User.findById(req.body.assignedTo)
          .select("_id fullName email")
          .lean();

        if (!user) {
          return res.status(404).json({
            success: false,
            message: "Assigned admin/user not found",
          });
        }

        update.assignedTo = user._id;
        update.assignedToName = user.fullName || user.email || "Admin";
      }
    }

    const ticket = await SupportTicket.findByIdAndUpdate(
      req.params.id,
      update,
      {
        new: true,
        runValidators: true,
      },
    );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Support ticket not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Support ticket updated successfully",
      data: normalizeTicket(ticket),
    });
  } catch (error) {
    console.error("Admin Support UPDATE Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update support ticket",
    });
  }
};

exports.replySupportTicket = async (req, res) => {
  try {
    const message = clean(req.body.message);

    if (!message) {
      return res.status(400).json({
        success: false,
        message: "Reply message is required",
      });
    }

    const ticket = await SupportTicket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Support ticket not found",
      });
    }

    if (!ticket.firstResponseAt) {
      ticket.firstResponseAt = new Date();
    }

    if (ticket.status === "Open") {
      ticket.status = "In Progress";
    }

    ticket.messages.push({
      senderName: getAdminName(req),
      senderRole: "admin",
      message,
    });

    await ticket.save();

    return res.status(200).json({
      success: true,
      message: "Reply sent successfully",
      data: normalizeTicket(ticket),
    });
  } catch (error) {
    console.error("Admin Support REPLY Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to send reply",
    });
  }
};

exports.deleteSupportTicket = async (req, res) => {
  try {
    const ticket = await SupportTicket.findByIdAndDelete(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Support ticket not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Support ticket deleted successfully",
      id: req.params.id,
    });
  } catch (error) {
    console.error("Admin Support DELETE Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete support ticket",
    });
  }
};
