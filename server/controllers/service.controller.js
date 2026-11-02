const mongoose = require("mongoose");
const Service = require("../models/Service");
const Business = require("../models/Business");
const Category = require("../models/Category");

const isObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

const toBoolean = (value, fallback = true) => {
  if (value === undefined || value === null || value === "") return fallback;
  if (typeof value === "boolean") return value;
  return String(value).toLowerCase() === "true";
};

const makeSlug = (value) =>
  String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const makeServiceCode = async () => {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const code = `SER-${Math.floor(10000 + Math.random() * 90000)}`;
    const exists = await Service.exists({ serviceCode: code });
    if (!exists) return code;
  }

  return `SER-${Date.now().toString().slice(-8)}`;
};

const populateService = (query) =>
  query
    .populate("category", "name title categoryName slug")
    .populate("business", "businessName email mobile city state");

const normalizeService = (service) => {
  if (!service) return service;

  const item =
    typeof service.toObject === "function" ? service.toObject() : service;

  return {
    ...item,
    id: item._id,
    serviceCode: item.serviceCode || `SER-${String(item._id).slice(-5)}`,
    image: item.image || item.images?.[0] || "",
    price: Number(item.price || 0),
    status: item.status !== false,
    approvalStatus: item.approvalStatus || "Pending",
  };
};

const buildFilters = async ({
  search = "",
  category = "all",
  business = "all",
  status = "all",
  approval = "all",
}) => {
  const query = {};

  if (search.trim()) {
    const regex = new RegExp(search.trim(), "i");
    const [businesses, categories] = await Promise.all([
      Business.find({
        $or: [{ businessName: regex }, { email: regex }],
      }).select("_id"),
      Category.find({
        $or: [{ name: regex }, { title: regex }, { categoryName: regex }],
      }).select("_id"),
    ]);

    query.$or = [
      { serviceName: regex },
      { serviceCode: regex },
      { description: regex },
      { business: { $in: businesses.map((x) => x._id) } },
      { category: { $in: categories.map((x) => x._id) } },
    ];
  }

  if (category !== "all" && category !== "All Categories") {
    if (isObjectId(category)) query.category = category;
    else query.category = "__no_matching_category__";
  }

  if (business !== "all" && business !== "All Businesses") {
    if (isObjectId(business)) query.business = business;
    else query.business = "__no_matching_business__";
  }

  if (status === "active") query.status = true;
  if (status === "inactive") query.status = false;

  if (approval === "approved") query.approvalStatus = "Approved";
  if (approval === "pending") query.approvalStatus = "Pending";
  if (approval === "rejected") query.approvalStatus = "Rejected";

  return query;
};

exports.getServices = async (req, res) => {
  try {
    const {
      search = "",
      category = "all",
      business = "all",
      status = "all",
      approval = "all",
      page = 1,
      limit = 10,
    } = req.query;

    const currentPage = Math.max(Number(page) || 1, 1);
    const pageLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);
    const query = await buildFilters({
      search,
      category,
      business,
      status,
      approval,
    });

    const [total, rows, stats, categories, businesses] = await Promise.all([
      Service.countDocuments(query),
      populateService(
        Service.find(query)
          .sort({ createdAt: -1 })
          .skip((currentPage - 1) * pageLimit)
          .limit(pageLimit),
      ),
      Promise.all([
        Service.countDocuments({}),
        Service.countDocuments({ status: true }),
        Service.countDocuments({
          $or: [
            { approvalStatus: "Pending" },
            { approvalStatus: { $exists: false } },
            { approvalStatus: null },
            { approvalStatus: "" },
          ],
        }),
        Service.countDocuments({ approvalStatus: "Rejected" }),
        Service.countDocuments({ status: false }),
      ]),
      Category.find({ status: { $ne: false } })
        .select("_id name title categoryName slug")
        .sort({ name: 1, title: 1 })
        .lean(),
      Business.find({ isActive: { $ne: false } })
        .select("_id businessName email city state")
        .sort({ businessName: 1 })
        .lean(),
    ]);

    const data = rows.map(normalizeService);
    const [
      totalServices,
      activeServices,
      pendingApproval,
      rejectedServices,
      inactiveServices,
    ] = stats;

    return res.status(200).json({
      success: true,
      data,
      stats: {
        totalServices,
        activeServices,
        pendingApproval,
        rejectedServices,
        inactiveServices,
      },
      filters: {
        categories,
        businesses,
      },
      pagination: {
        total,
        page: currentPage,
        limit: pageLimit,
        totalPages: Math.max(Math.ceil(total / pageLimit), 1),
      },
    });
  } catch (error) {
    console.error("Admin Services GET Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load services",
    });
  }
};

exports.getBusinessServices = async (req, res) => {
  try {
    const businessId = req.user?.id;
    if (!businessId || !isObjectId(businessId)) {
      return res.status(401).json({ success: false, message: "Business authentication required" });
    }

    const { search = "", category = "all", status = "all", page = 1, limit = 7 } = req.query;
    const currentPage = Math.max(Number(page) || 1, 1);
    const pageLimit = Math.min(Math.max(Number(limit) || 7, 1), 100);
    const query = { business: businessId };

    if (String(search).trim()) {
      const safeSearch = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      query.serviceName = { $regex: safeSearch, $options: "i" };
    }
    if (category && category !== "all") query.category = category;
    if (status === "active") query.status = true;
    if (status === "inactive") query.status = false;

    const [services, total, totalServices, activeServices, inactiveServices] = await Promise.all([
      populateService(Service.find(query).sort({ createdAt: -1 }).skip((currentPage - 1) * pageLimit).limit(pageLimit)),
      Service.countDocuments(query),
      Service.countDocuments({ business: businessId }),
      Service.countDocuments({ business: businessId, status: true }),
      Service.countDocuments({ business: businessId, status: false }),
    ]);

    const totalViews = await Service.aggregate([
      { $match: { business: new mongoose.Types.ObjectId(businessId) } },
      { $group: { _id: null, totalViews: { $sum: "$views" } } },
    ]);

    return res.status(200).json({
      success: true,
      data: services.map(normalizeService),
      count: total,
      pagination: { total, page: currentPage, limit: pageLimit, totalPages: Math.max(1, Math.ceil(total / pageLimit)) },
      stats: { totalServices, activeServices, inactiveServices, totalViews: totalViews[0]?.totalViews || 0 },
    });
  } catch (error) {
    console.error("Get Business Services Error:", error);
    return res.status(500).json({ success: false, message: "Unable to fetch business services" });
  }
};

exports.getServiceById = async (req, res) => {
  try {
    const key = String(req.params.id || "").trim();

    if (!key) {
      return res.status(400).json({
        success: false,
        message: "Service identifier is required",
      });
    }

    let service = null;

    // =====================================================
    // 1. MONGODB OBJECT ID
    // =====================================================

    if (isObjectId(key)) {
      service = await populateService(Service.findById(key));
    }

    // =====================================================
    // 2. EXACT SLUG
    // =====================================================

    if (!service) {
      service = await populateService(
        Service.findOne({
          slug: key,
        }).sort({ createdAt: -1 }),
      );
    }

    // =====================================================
    // 3. SLUG PREFIX
    //
    // car-service
    // car-service-123456
    // =====================================================

    if (!service) {
      const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      service = await populateService(
        Service.findOne({
          slug: new RegExp(`^${escapedKey}(?:-|$)`, "i"),
        }).sort({ createdAt: -1 }),
      );
    }

    // =====================================================
    // 4. CONVERT URL SLUG TO NAME
    //
    // car-service
    // =>
    // Car Service
    // =====================================================

    const serviceName = key.replace(/-/g, " ").replace(/\s+/g, " ").trim();

    const escapedName = serviceName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    // =====================================================
    // 5. SEARCH ALL COMMON SERVICE NAME FIELDS
    // =====================================================

    if (!service) {
      service = await populateService(
        Service.findOne({
          $or: [
            {
              serviceName: new RegExp(`^${escapedName}$`, "i"),
            },
            {
              name: new RegExp(`^${escapedName}$`, "i"),
            },
            {
              title: new RegExp(`^${escapedName}$`, "i"),
            },
            {
              service: new RegExp(`^${escapedName}$`, "i"),
            },
          ],
        }).sort({ createdAt: -1 }),
      );
    }

    // =====================================================
    // 6. CASE-INSENSITIVE PARTIAL NAME SEARCH
    //
    // Extra fallback:
    // Car Service
    // Car service
    // car service
    // =====================================================

    if (!service) {
      service = await populateService(
        Service.findOne({
          $or: [
            {
              serviceName: new RegExp(escapedName, "i"),
            },
            {
              name: new RegExp(escapedName, "i"),
            },
            {
              title: new RegExp(escapedName, "i"),
            },
            {
              service: new RegExp(escapedName, "i"),
            },
          ],
        }).sort({ createdAt: -1 }),
      );
    }

    // =====================================================
    // 7. STILL NOT FOUND
    // =====================================================

    if (!service) {
      console.log("======================================");
      console.log("SERVICE NOT FOUND");
      console.log("Requested key:", key);
      console.log("Converted name:", serviceName);
      console.log("======================================");

      return res.status(404).json({
        success: false,
        message: "Service not found",
        requestedService: key,
      });
    }

    // =====================================================
    // 8. SUCCESS
    // =====================================================

    const normalized = normalizeService(service);

    console.log("======================================");
    console.log("SERVICE FOUND");
    console.log("Requested:", key);
    console.log("Service:", normalized);
    console.log("======================================");

    return res.status(200).json({
      success: true,
      data: normalized,
    });
  } catch (error) {
    console.error("Public Service GET Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load service",
    });
  }
};

exports.createService = async (req, res) => {
  try {
    const businessId = req.user?.id;
    const {
      serviceName,
      category,
      price,
      priceUnit,
      description,
      image,
      images,
      status,
    } = req.body;
    if (!businessId || !isObjectId(businessId))
      return res
        .status(401)
        .json({ success: false, message: "Business authentication required" });
    if (!serviceName?.trim())
      return res
        .status(400)
        .json({ success: false, message: "Service name is required" });
    if (!isObjectId(category) || !(await Category.exists({ _id: category })))
      return res
        .status(400)
        .json({ success: false, message: "A valid category is required" });
    if (!(await Business.exists({ _id: businessId })))
      return res
        .status(404)
        .json({ success: false, message: "Business account not found" });
    const cleanName = serviceName.trim();
    const slug = `${makeSlug(cleanName) || "service"}-${Date.now()}`;
    const service = await Service.create({
      serviceName: cleanName,
      serviceCode: await makeServiceCode(),
      slug,
      category,
      business: businessId,
      price: Number(price || 0),
      priceUnit: String(priceUnit || "Starting").trim(),
      description: String(description || "").trim(),
      image: String(image || "").trim(),
      images: Array.isArray(images) ? images.filter(Boolean) : [],
      status: toBoolean(status, true),
      approvalStatus: "Pending",
      featured: false,
    });
    const populated = await populateService(Service.findById(service._id));
    return res.status(201).json({
      success: true,
      message: "Service created successfully",
      data: normalizeService(populated),
    });
  } catch (error) {
    console.error("Business Service CREATE Error:", error);
    if (error.code === 11000)
      return res.status(409).json({
        success: false,
        message: "A service with this unique value already exists",
      });
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create service",
    });
  }
};

exports.updateService = async (req, res) => {
  try {
    const businessId = req.user?.id;
    if (!businessId || !isObjectId(businessId))
      return res
        .status(401)
        .json({ success: false, message: "Business authentication required" });
    if (!isObjectId(req.params.id))
      return res
        .status(400)
        .json({ success: false, message: "Invalid service ID" });
    const existing = await Service.findOne({
      _id: req.params.id,
      business: businessId,
    });
    if (!existing)
      return res.status(404).json({
        success: false,
        message: "Service not found for this business",
      });
    const update = { ...req.body };
    delete update.business;
    delete update._id;
    delete update.slug;
    delete update.serviceCode;
    if (
      update.category !== undefined &&
      (!isObjectId(update.category) ||
        !(await Category.exists({ _id: update.category })))
    )
      return res
        .status(400)
        .json({ success: false, message: "A valid category is required" });
    if (update.price !== undefined) update.price = Number(update.price);
    if (update.status !== undefined) update.status = toBoolean(update.status);
    if (update.serviceName !== undefined) {
      update.serviceName = String(update.serviceName).trim();
      if (!update.serviceName)
        return res
          .status(400)
          .json({ success: false, message: "Service name cannot be empty" });
    }
    const service = await Service.findOneAndUpdate(
      { _id: req.params.id, business: businessId },
      update,
      { new: true, runValidators: true },
    );
    const populated = await populateService(Service.findById(service._id));
    return res.status(200).json({
      success: true,
      message: "Service updated successfully",
      data: normalizeService(populated),
    });
  } catch (error) {
    console.error("Business Service UPDATE Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update service",
    });
  }
};

exports.toggleServiceStatus = async (req, res) => {
  try {
    if (!isObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID",
      });
    }

    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    service.status = !service.status;
    await service.save();

    const populated = await populateService(Service.findById(service._id));

    return res.status(200).json({
      success: true,
      message: service.status ? "Service activated" : "Service hidden",
      data: normalizeService(populated),
    });
  } catch (error) {
    console.error("Admin Service STATUS Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update service status",
    });
  }
};

exports.deleteService = async (req, res) => {
  try {
    const businessId = req.user?.id;
    if (!businessId || !isObjectId(businessId))
      return res
        .status(401)
        .json({ success: false, message: "Business authentication required" });
    if (!isObjectId(req.params.id))
      return res
        .status(400)
        .json({ success: false, message: "Invalid service ID" });
    const service = await Service.findOneAndDelete({
      _id: req.params.id,
      business: businessId,
    });
    if (!service)
      return res.status(404).json({
        success: false,
        message: "Service not found for this business",
      });
    return res.status(200).json({
      success: true,
      message: "Service deleted successfully",
      id: req.params.id,
    });
  } catch (error) {
    console.error("Business Service DELETE Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to delete service",
    });
  }
};
