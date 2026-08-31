const mongoose = require("mongoose");
const Address = require("../models/Address");

const getUserId = (req) => req.user?.id || req.user?._id;

const normalize = (body = {}) => ({
  label: ["Home", "Work", "Other"].includes(body.label) ? body.label : "Other",
  addressLine1: String(body.addressLine1 || body.address || "").trim(),
  addressLine2: String(body.addressLine2 || "").trim(),
  city: String(body.city || "").trim(),
  state: String(body.state || "").trim(),
  pincode: String(body.pincode || "").trim(),
  phone: String(body.phone || body.mobile || "").trim(),
  isDefault: Boolean(body.isDefault),
});

const validate = (data) => {
  if (!data.addressLine1) return "Address Line 1 is required";
  if (!data.city) return "City is required";
  if (!data.state) return "State is required";
  return null;
};

const clearOtherDefaults = async (userId, exceptId = null) => {
  const query = {
    user: userId,
    isDefault: true,
  };

  if (exceptId) {
    query._id = { $ne: exceptId };
  }

  await Address.updateMany(query, { $set: { isDefault: false } });
};

// GET /api/addresses
exports.getAddresses = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User authentication required",
      });
    }

    const addresses = await Address.find({ user: userId }).sort({
      isDefault: -1,
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      data: addresses,
      stats: {
        total: addresses.length,
        home: addresses.filter((x) => x.label === "Home").length,
        work: addresses.filter((x) => x.label === "Work").length,
        other: addresses.filter((x) => x.label === "Other").length,
      },
    });
  } catch (error) {
    console.error("Get Addresses Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch addresses",
      error: error.message,
    });
  }
};

// POST /api/addresses
exports.createAddress = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User authentication required",
      });
    }

    const data = normalize(req.body);
    const validationError = validate(data);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const existingCount = await Address.countDocuments({ user: userId });

    // First saved address is automatically default.
    if (existingCount === 0) {
      data.isDefault = true;
    }

    if (data.isDefault) {
      await clearOtherDefaults(userId);
    }

    const address = await Address.create({
      user: userId,
      ...data,
    });

    return res.status(201).json({
      success: true,
      message: "Address added successfully",
      data: address,
    });
  } catch (error) {
    console.error("Create Address Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to add address",
      error: error.message,
    });
  }
};

// PUT /api/addresses/:id
exports.updateAddress = async (req, res) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User authentication required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID",
      });
    }

    const data = normalize(req.body);
    const validationError = validate(data);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const existing = await Address.findOne({
      _id: id,
      user: userId,
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    if (data.isDefault) {
      await clearOtherDefaults(userId, id);
    }

    Object.assign(existing, data);
    await existing.save();

    return res.status(200).json({
      success: true,
      message: "Address updated successfully",
      data: existing,
    });
  } catch (error) {
    console.error("Update Address Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update address",
      error: error.message,
    });
  }
};

// DELETE /api/addresses/:id
exports.deleteAddress = async (req, res) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User authentication required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID",
      });
    }

    const address = await Address.findOneAndDelete({
      _id: id,
      user: userId,
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    // Keep exactly one default if addresses remain.
    if (address.isDefault) {
      const replacement = await Address.findOne({
        user: userId,
      }).sort({ createdAt: -1 });

      if (replacement) {
        replacement.isDefault = true;
        await replacement.save();
      }
    }

    return res.status(200).json({
      success: true,
      message: "Address deleted successfully",
      data: address,
    });
  } catch (error) {
    console.error("Delete Address Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to delete address",
      error: error.message,
    });
  }
};

// PATCH /api/addresses/:id/default
exports.setDefaultAddress = async (req, res) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User authentication required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID",
      });
    }

    const address = await Address.findOne({
      _id: id,
      user: userId,
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    await clearOtherDefaults(userId, id);

    address.isDefault = true;
    await address.save();

    return res.status(200).json({
      success: true,
      message: "Default address updated successfully",
      data: address,
    });
  } catch (error) {
    console.error("Set Default Address Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to set default address",
      error: error.message,
    });
  }
};
