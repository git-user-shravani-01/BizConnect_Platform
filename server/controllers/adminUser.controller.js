const User = require("../models/User");

// ======================================================
// GET ALL USERS
// GET /api/admin/users
// ======================================================

exports.getUsers = async (req, res) => {
  try {
    const {
      search = "",
      role = "all",
      status = "all",
      page = 1,
      limit = 10,
    } = req.query;

    const currentPage = Math.max(Number(page) || 1, 1);
    const perPage = Math.max(Number(limit) || 10, 1);
    const skip = (currentPage - 1) * perPage;

    // ------------------------------------------
    // Build query
    // ------------------------------------------

    const query = {};

    // Search
    if (search.trim()) {
      const searchRegex = new RegExp(search.trim(), "i");

      query.$or = [
        { fullName: searchRegex },
        { email: searchRegex },
        { mobile: searchRegex },
      ];
    }

    // Role filter
    if (role && role !== "all") {
      query.role = role;
    }

    // Status filter
    if (status === "active") {
      query.isActive = true;
    }

    if (status === "inactive") {
      query.isActive = false;
    }

    // ------------------------------------------
    // Database queries
    // ------------------------------------------

    const [users, total] = await Promise.all([
      User.find(query)
        .select(
          "_id fullName email mobile role isVerified isActive profileImage createdAt updatedAt",
        )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(perPage)
        .lean(),

      User.countDocuments(query),
    ]);

    const totalPages = Math.ceil(total / perPage);

    return res.status(200).json({
      success: true,
      message: "Users loaded successfully",

      data: users,

      pagination: {
        total,
        page: currentPage,
        limit: perPage,
        totalPages,
        hasNextPage: currentPage < totalPages,
        hasPreviousPage: currentPage > 1,
      },
    });
  } catch (error) {
    console.error("Admin get users error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load users",
    });
  }
};

// ======================================================
// GET SINGLE USER
// GET /api/admin/users/:id
// ======================================================

exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id)
      .select(
        "_id fullName email mobile role isVerified isActive profileImage createdAt updatedAt",
      )
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Admin get user error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load user",
    });
  }
};

// ======================================================
// UPDATE USER
// PATCH /api/admin/users/:id
// ======================================================

exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;

    const allowedFields = [
      "fullName",
      "email",
      "mobile",
      "role",
      "isVerified",
      "isActive",
      "profileImage",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    // Don't allow admin to accidentally remove their own admin role.
    if (
      String(req.user?.id) === String(id) &&
      updates.role &&
      updates.role !== "admin"
    ) {
      return res.status(400).json({
        success: false,
        message: "You cannot remove your own admin role.",
      });
    }

    const user = await User.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    })
      .select(
        "_id fullName email mobile role isVerified isActive profileImage createdAt updatedAt",
      )
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: user,
    });
  } catch (error) {
    console.error("Admin update user error:", error);

    // Duplicate email/mobile
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Email or mobile number already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update user",
    });
  }
};

// ======================================================
// TOGGLE USER STATUS
// PATCH /api/admin/users/:id/status
// ======================================================

exports.toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent admin from disabling themselves.
    if (String(req.user?.id) === String(id)) {
      return res.status(400).json({
        success: false,
        message: "You cannot deactivate your own account.",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.isActive = !user.isActive;

    await user.save();

    return res.status(200).json({
      success: true,
      message: user.isActive
        ? "User activated successfully"
        : "User deactivated successfully",

      data: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        isVerified: user.isVerified,
        isActive: user.isActive,
        profileImage: user.profileImage,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    console.error("Admin toggle user status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update user status",
    });
  }
};

// ======================================================
// DELETE USER
// DELETE /api/admin/users/:id
// ======================================================

exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent admin from deleting themselves.
    if (String(req.user?.id) === String(id)) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own admin account.",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await User.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
      data: {
        id,
      },
    });
  } catch (error) {
    console.error("Admin delete user error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete user",
    });
  }
};
