const TeamMember = require("../models/TeamMember");

// GET ALL
const getAllMembers = async (req, res) => {
  try {
    const data = await TeamMember.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CREATE / INVITE
const createMember = async (req, res) => {
  try {
    const { fullName, email, role, department = "" } = req.body;

    if (!fullName || !email || !role) {
      return res.status(400).json({
        success: false,
        message: "Full name, email and role are required.",
      });
    }

    const member = await TeamMember.create({
      fullName,
      email,
      role,
      department,
      status: "Pending",
      lastActive: "Invitation sent",
    });

    res.status(201).json({
      success: true,
      message: "Invitation sent successfully.",
      data: member,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE
const updateMember = async (req, res) => {
  try {
    const member = await TeamMember.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Team member not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Team member updated successfully.",
      data: member,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE
const deleteMember = async (req, res) => {
  try {
    const member = await TeamMember.findByIdAndDelete(req.params.id);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Team member not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Team member removed successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getAllMembers,
  createMember,
  updateMember,
  deleteMember,
};
