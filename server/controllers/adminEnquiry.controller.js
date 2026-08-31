const mongoose = require("mongoose");
const Enquiry = require("../models/Enquiry");
const Service = require("../models/Service");
const Business = require("../models/Business");

const STATUS_MAP = {
  new: ["New"],
  pending: ["Pending"],
  responded: ["Responded", "Contacted"],
  closed: ["Closed", "Completed", "Cancelled"],
  spam: ["Spam"],
};

const NORMALIZE = (value) => {
  if (value === "Contacted") return "Responded";
  if (["Completed", "Cancelled"].includes(value)) return "Closed";
  return value || "New";
};

const isObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

const populate = (query) =>
  query
    .populate("business", "businessName city state email mobile logo")
    .populate("service", "serviceName slug");

async function addSearchRelations(filter, search) {
  const q = String(search || "").trim();
  if (!q) return;

  const regex = { $regex: q, $options: "i" };
  const [businesses, services] = await Promise.all([
    Business.find({
      $or: [
        { businessName: regex },
        { city: regex },
        { state: regex },
        { email: regex },
      ],
    })
      .select("_id")
      .lean(),
    Service.find({
      $or: [{ serviceName: regex }, { slug: regex }],
    })
      .select("_id")
      .lean(),
  ]);

  const relationIds = [
    ...businesses.map((item) => item._id),
    ...services.map((item) => item._id),
  ];

  filter.$or = [
    { customerName: regex },
    { email: regex },
    { phone: regex },
    { city: regex },
    { message: regex },
  ];

  if (relationIds.length) {
    filter.$or.push({ business: { $in: businesses.map((item) => item._id) } });
    filter.$or.push({ service: { $in: services.map((item) => item._id) } });
  }
}

function applyStatus(filter, status) {
  const key = String(status || "all").toLowerCase();
  if (key !== "all" && STATUS_MAP[key]) {
    filter.status = { $in: STATUS_MAP[key] };
  }
}

function applyType(filter, type) {
  const key = String(type || "all").toLowerCase();
  if (key === "service") filter.service = { $ne: null };
  if (key === "general") filter.service = null;
}

function applyDateRange(filter, startDate, endDate) {
  if (!startDate && !endDate) return;
  filter.createdAt = {};
  if (startDate) filter.createdAt.$gte = new Date(`${startDate}T00:00:00.000Z`);
  if (endDate) filter.createdAt.$lte = new Date(`${endDate}T23:59:59.999Z`);
}

async function buildFilter(query) {
  const {
    search = "",
    status = "all",
    service = "all",
    business = "all",
    type = "all",
    startDate = "",
    endDate = "",
  } = query;

  const filter = {};
  await addSearchRelations(filter, search);
  applyStatus(filter, status);
  applyType(filter, type);

  if (service !== "all" && service && isObjectId(service))
    filter.service = service;
  if (business !== "all" && business && isObjectId(business))
    filter.business = business;

  applyDateRange(filter, startDate, endDate);
  return filter;
}

async function countStats() {
  const [
    total,
    newCount,
    pendingCount,
    respondedCount,
    closedCount,
    spamCount,
  ] = await Promise.all([
    Enquiry.countDocuments({}),
    Enquiry.countDocuments({ status: "New" }),
    Enquiry.countDocuments({ status: "Pending" }),
    Enquiry.countDocuments({ status: { $in: ["Responded", "Contacted"] } }),
    Enquiry.countDocuments({
      status: { $in: ["Closed", "Completed", "Cancelled"] },
    }),
    Enquiry.countDocuments({ status: "Spam" }),
  ]);

  return {
    total,
    new: newCount,
    pending: pendingCount,
    responded: respondedCount,
    closed: closedCount,
    spam: spamCount,
  };
}

async function getFilterOptions() {
  const [serviceIds, businessIds] = await Promise.all([
    Enquiry.distinct("service", { service: { $ne: null } }),
    Enquiry.distinct("business", { business: { $ne: null } }),
  ]);

  const [services, businesses] = await Promise.all([
    serviceIds.length
      ? Service.find({ _id: { $in: serviceIds } })
          .select("_id serviceName")
          .sort({ serviceName: 1 })
          .lean()
      : [],
    businessIds.length
      ? Business.find({ _id: { $in: businessIds } })
          .select("_id businessName city state")
          .sort({ businessName: 1 })
          .lean()
      : [],
  ]);

  return { services, businesses };
}

exports.getEnquiries = async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);
    const filter = await buildFilter(req.query);
    const skip = (page - 1) * limit;

    const [total, rows, stats, filters] = await Promise.all([
      Enquiry.countDocuments(filter),
      populate(
        Enquiry.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      ),
      countStats(),
      getFilterOptions(),
    ]);

    const data = rows.map((item) => ({
      ...item.toObject(),
      id: item._id,
      type: item.service ? "Service" : "General",
      normalizedStatus: NORMALIZE(item.status),
    }));

    return res.json({
      success: true,
      data,
      stats,
      filters: {
        ...filters,
        types: ["Service", "General"],
      },
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(Math.ceil(total / limit), 1),
      },
    });
  } catch (error) {
    console.error("Admin Enquiries GET Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load enquiries",
    });
  }
};

exports.getEnquiryById = async (req, res) => {
  try {
    if (!isObjectId(req.params.id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid enquiry ID" });
    }

    const enquiry = await populate(Enquiry.findById(req.params.id));
    if (!enquiry) {
      return res
        .status(404)
        .json({ success: false, message: "Enquiry not found" });
    }

    return res.json({
      success: true,
      data: {
        ...enquiry.toObject(),
        id: enquiry._id,
        type: enquiry.service ? "Service" : "General",
        normalizedStatus: NORMALIZE(enquiry.status),
      },
    });
  } catch (error) {
    console.error("Admin Enquiry GET ONE Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load enquiry",
    });
  }
};

exports.updateEnquiry = async (req, res) => {
  try {
    if (!isObjectId(req.params.id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid enquiry ID" });
    }

    const allowed = [
      "customerName",
      "email",
      "phone",
      "city",
      "message",
      "status",
      "business",
      "service",
    ];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const validStatuses = [
      "New",
      "Pending",
      "Responded",
      "Closed",
      "Spam",
      "Contacted",
      "Completed",
      "Cancelled",
    ];

    if (updates.status && !validStatuses.includes(updates.status)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid enquiry status" });
    }

    if (updates.business && !isObjectId(updates.business)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid business ID" });
    }
    if (updates.service && !isObjectId(updates.service)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid service ID" });
    }

    const enquiry = await populate(
      Enquiry.findByIdAndUpdate(req.params.id, updates, {
        new: true,
        runValidators: true,
      }),
    );

    if (!enquiry) {
      return res
        .status(404)
        .json({ success: false, message: "Enquiry not found" });
    }

    return res.json({
      success: true,
      message: "Enquiry updated successfully",
      data: {
        ...enquiry.toObject(),
        id: enquiry._id,
        type: enquiry.service ? "Service" : "General",
        normalizedStatus: NORMALIZE(enquiry.status),
      },
    });
  } catch (error) {
    console.error("Admin Enquiry UPDATE Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update enquiry",
    });
  }
};

exports.deleteEnquiry = async (req, res) => {
  try {
    if (!isObjectId(req.params.id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid enquiry ID" });
    }

    const enquiry = await Enquiry.findByIdAndDelete(req.params.id);
    if (!enquiry) {
      return res
        .status(404)
        .json({ success: false, message: "Enquiry not found" });
    }

    return res.json({ success: true, message: "Enquiry deleted successfully" });
  } catch (error) {
    console.error("Admin Enquiry DELETE Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to delete enquiry",
    });
  }
};
