const Business = require("../models/Business");
const slugify = require("slugify");

exports.createAdminBusiness = async (req, res) => {
  try {
    const {
      businessName,
      ownerName,
      email,
      mobile,
      category,
      subCategory,
      businessType,
      yearEstablished,
      employees,
      gstNumber,
      panNumber,
      registrationNumber,
      description,
      addressLine1,
      addressLine2,
      city,
      state,
      pincode,
      logo,
      banner,
      alternateMobile,
      website,
      additionalCategories,
      openingTime,
      closingTime,
      workingDays,
      password,
      isVerified,
      isActive,
    } = req.body;

    if (
      !businessName ||
      !ownerName ||
      !email ||
      !mobile ||
      !category ||
      !businessType ||
      !city
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Business name, owner name, email, mobile, category, business type and city are required",
      });
    }

    const cleanEmail = String(email).toLowerCase().trim();
    const cleanMobile = String(mobile).trim();

    const existing = await Business.findOne({
      $or: [{ email: cleanEmail }, { mobile: cleanMobile }],
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message:
          existing.email === cleanEmail
            ? "Email already exists"
            : "Mobile number already exists",
      });
    }

    const business = await Business.create({
      businessName: String(businessName).trim(),
      ownerName: String(ownerName).trim(),
      email: cleanEmail,
      mobile: cleanMobile,
      category,
      subCategory: subCategory || "",
      businessType,
      yearEstablished: yearEstablished || "",
      employees: employees || "",
      gstNumber: gstNumber || "",
      panNumber: panNumber || "",
      registrationNumber: registrationNumber || "",
      description: description || "",
      addressLine1: addressLine1 || "",
      addressLine2: addressLine2 || "",
      city,
      state: state || "",
      pincode: pincode || "",
      logo: logo || "",
      banner: banner || "",
      alternateMobile: alternateMobile || "",
      website: website || "",
      additionalCategories: Array.isArray(additionalCategories)
        ? additionalCategories
        : [],
      openingTime: openingTime || "",
      closingTime: closingTime || "",
      workingDays: Array.isArray(workingDays) ? workingDays : [],
      password: password || "ChangeMe@123",
      role: "business",
      isVerified: isVerified === undefined ? true : Boolean(isVerified),
      isActive: isActive === undefined ? true : Boolean(isActive),
    });

    return res.status(201).json({
      success: true,
      message: "Business created successfully",
      data: business,
    });
  } catch (error) {
    console.error("Admin Business CREATE Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create business",
    });
  }
};

exports.getAdminBusinesses = async (req, res) => {
  try {
    const businesses = await Business.find({})
      .select("-password -mobileOtp -mobileOtpExpiry")
      .sort({ createdAt: -1 })
      .lean();

    const data = businesses.map((b) => ({
      id: b._id,
      _id: b._id,
      businessName: b.businessName || "",
      ownerName: b.ownerName || "",
      email: b.email || "",
      mobile: b.mobile || "",
      phone: b.mobile || "",
      category: b.category || "",
      subCategory: b.subCategory || "",
      businessType: b.businessType || "",
      city: b.city || "",
      state: b.state || "",
      pincode: b.pincode || "",
      address: b.address || b.addressLine1 || "",
      addressLine1: b.addressLine1 || "",
      description: b.description || "",
      logo: b.logo || "",
      banner: b.banner || "",
      website: b.website || "",
      gstNumber: b.gstNumber || "",
      panNumber: b.panNumber || "",
      registrationNumber: b.registrationNumber || "",
      alternateMobile: b.alternateMobile || "",
      openingTime: b.openingTime || "",
      closingTime: b.closingTime || "",
      workingDays: Array.isArray(b.workingDays) ? b.workingDays : [],
      additionalCategories: Array.isArray(b.additionalCategories)
        ? b.additionalCategories
        : [],
      isVerified: b.isVerified === true,
      verified: b.isVerified === true,
      isActive: b.isActive !== false,
      status: b.isActive !== false,
      createdAt: b.createdAt,
      updatedAt: b.updatedAt,
    }));

    return res.json({ success: true, count: data.length, data });
  } catch (error) {
    console.error("Admin Businesses GET Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load businesses",
      error: error.message,
    });
  }
};

exports.getAdminBusinessById = async (req, res) => {
  try {
    const business = await Business.findById(req.params.id)
      .select("-password -mobileOtp -mobileOtpExpiry")
      .lean();

    if (!business)
      return res.status(404).json({
        success: false,
        message: "Business not found",
      });

    return res.json({ success: true, data: business });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load business",
    });
  }
};

exports.updateAdminBusiness = async (req, res) => {
  try {
    const update = { ...req.body };
    delete update.password;
    delete update.role;
    delete update.mobileOtp;
    delete update.mobileOtpExpiry;

    const business = await Business.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    })
      .select("-password -mobileOtp -mobileOtpExpiry")
      .lean();

    if (!business)
      return res.status(404).json({
        success: false,
        message: "Business not found",
      });

    return res.json({
      success: true,
      message: "Business updated successfully",
      data: business,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update business",
    });
  }
};

exports.deleteAdminBusiness = async (req, res) => {
  try {
    const business = await Business.findByIdAndDelete(req.params.id);

    if (!business)
      return res.status(404).json({
        success: false,
        message: "Business not found",
      });

    return res.json({
      success: true,
      message: "Business deleted successfully",
      id: req.params.id,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to delete business",
    });
  }
};
