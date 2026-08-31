const Enquiry = require("../models/Enquiry");

// ==========================================
// CREATE ENQUIRY
// ==========================================
const createEnquiry = async (req, res) => {
  try {
    const {
      customerId,
      business,
      service,
      customerName,
      email,
      phone,
      city,
      message,
      status,
    } = req.body;

    const enquiry = await Enquiry.create({
      customerId: customerId || undefined,
      business,
      service: service || undefined,
      customerName,
      email,
      phone,
      city,
      message: message || "",
      status: status || "New",
    });

    const populatedEnquiry = await Enquiry.findById(enquiry._id)
      .populate("business", "businessName city logo")
      .populate("service", "serviceName");

    res.status(201).json({
      success: true,
      message: "Enquiry submitted successfully.",
      data: populatedEnquiry,
    });
  } catch (error) {
    console.error("Create Enquiry Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// GET ALL ENQUIRIES
// ==========================================
const getAllEnquiries = async (req, res) => {
  try {
    const {
      userId = "",
      search = "",
      status = "",
      service = "",
      startDate = "",
      endDate = "",
    } = req.query;

    const filter = {};

    // User filter
    if (userId) {
      filter.customerId = userId;
    }

    // Search
    if (search.trim()) {
      filter.$or = [
        { customerName: { $regex: search.trim(), $options: "i" } },
        { email: { $regex: search.trim(), $options: "i" } },
        { phone: { $regex: search.trim(), $options: "i" } },
        { message: { $regex: search.trim(), $options: "i" } },
      ];
    }

    // Status
    if (status && status !== "All") {
      filter.status = status;
    }

    // Service
    if (service && service !== "All") {
      filter.service = service;
    }

    // Date range
    if (startDate || endDate) {
      filter.createdAt = {};

      if (startDate) {
        filter.createdAt.$gte = new Date(`${startDate}T00:00:00`);
      }

      if (endDate) {
        filter.createdAt.$lte = new Date(`${endDate}T23:59:59`);
      }
    }

    const enquiries = await Enquiry.find(filter)
      .populate("business", "businessName city logo")
      .populate("service", "serviceName")
      .sort({ createdAt: -1 });

    const normalizeStatus = (status) => {
      if (status === "Contacted") return "Responded";
      if (status === "Completed") return "Closed";
      if (status === "Cancelled") return "Closed";

      return status || "New";
    };

    const stats = {
      total: enquiries.length,
      sent: enquiries.length,
      inProgress: 0,
      replied: 0,
      closed: 0,
    };

    enquiries.forEach((enquiry) => {
      const current = normalizeStatus(enquiry.status);

      if (current === "Pending") {
        stats.inProgress++;
      }

      if (current === "Responded") {
        stats.replied++;
      }

      if (current === "Closed") {
        stats.closed++;
      }
    });

    res.status(200).json({
      success: true,
      count: enquiries.length,
      stats,
      data: enquiries,
    });
  } catch (error) {
    console.error("Get Enquiries Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// GET ONE
// ==========================================
const getEnquiryById = async (req, res) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id)
      .populate("business", "businessName city logo")
      .populate("service", "serviceName");

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: enquiry,
    });
  } catch (error) {
    console.error("Get Enquiry Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// UPDATE
// ==========================================
const updateEnquiry = async (req, res) => {
  try {
    const enquiry = await Enquiry.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate("business", "businessName city logo")
      .populate("service", "serviceName");

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Enquiry updated successfully.",
      data: enquiry,
    });
  } catch (error) {
    console.error("Update Enquiry Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// DELETE
// ==========================================
const deleteEnquiry = async (req, res) => {
  try {
    const enquiry = await Enquiry.findByIdAndDelete(req.params.id);

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Enquiry deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Enquiry Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createEnquiry,
  getAllEnquiries,
  getEnquiryById,
  updateEnquiry,
  deleteEnquiry,
};
