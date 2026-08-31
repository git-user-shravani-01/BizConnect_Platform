const Gallery = require("../models/Gallery");

// ==========================================
// GET BUSINESS GALLERY
// ==========================================

exports.getGallery = async (req, res) => {
  try {
    const businessId = req.user?.id;

    if (!businessId) {
      return res.status(401).json({
        success: false,
        message: "Business authentication required",
      });
    }

    const photos = await Gallery.find({
      business: businessId,
    })
      .sort({ createdAt: -1 })
      .populate("business", "businessName");

    const totalPhotos = await Gallery.countDocuments({
      business: businessId,
    });

    const publicPhotos = await Gallery.countDocuments({
      business: businessId,
      visibility: "public",
    });

    const privatePhotos = await Gallery.countDocuments({
      business: businessId,
      visibility: "private",
    });

    const albums = await Gallery.distinct("album", {
      business: businessId,
    });

    return res.status(200).json({
      success: true,
      data: photos,
      stats: {
        totalPhotos,
        totalAlbums: albums.length,
        publicPhotos,
        privatePhotos,
      },
      albums,
    });
  } catch (error) {
    console.error("Get Gallery Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch gallery",
      error: error.message,
    });
  }
};

// ==========================================
// CREATE GALLERY PHOTO
// ==========================================

exports.createGalleryPhoto = async (req, res) => {
  try {
    const businessId = req.user?.id;

    if (!businessId) {
      return res.status(401).json({
        success: false,
        message: "Business authentication required",
      });
    }

    const { name, image, album, visibility, size } = req.body;

    if (!name || !image) {
      return res.status(400).json({
        success: false,
        message: "Photo name and image are required",
      });
    }

    const photo = await Gallery.create({
      name,
      image,
      business: businessId,
      album: album || "General",
      visibility: visibility === "private" ? "private" : "public",
      size: Number(size || 0),
    });

    const populatedPhoto = await Gallery.findById(photo._id).populate(
      "business",
      "businessName",
    );

    return res.status(201).json({
      success: true,
      message: "Gallery photo created successfully",
      data: populatedPhoto,
    });
  } catch (error) {
    console.error("Create Gallery Photo Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create gallery photo",
      error: error.message,
    });
  }
};

// ==========================================
// UPDATE GALLERY PHOTO
// ==========================================

exports.updateGalleryPhoto = async (req, res) => {
  try {
    const businessId = req.user?.id;

    if (!businessId) {
      return res.status(401).json({
        success: false,
        message: "Business authentication required",
      });
    }

    const photo = await Gallery.findOne({
      _id: req.params.id,
      business: businessId,
    });

    if (!photo) {
      return res.status(404).json({
        success: false,
        message: "Gallery photo not found",
      });
    }

    const { name, image, album, visibility, size } = req.body;

    if (name !== undefined) {
      photo.name = name;
    }

    if (image !== undefined) {
      photo.image = image;
    }

    if (album !== undefined) {
      photo.album = album;
    }

    if (visibility !== undefined) {
      photo.visibility = visibility === "private" ? "private" : "public";
    }

    if (size !== undefined) {
      photo.size = Number(size || 0);
    }

    await photo.save();

    const updatedPhoto = await Gallery.findById(photo._id).populate(
      "business",
      "businessName",
    );

    return res.status(200).json({
      success: true,
      message: "Gallery photo updated successfully",
      data: updatedPhoto,
    });
  } catch (error) {
    console.error("Update Gallery Photo Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update gallery photo",
      error: error.message,
    });
  }
};

// ==========================================
// DELETE GALLERY PHOTO
// ==========================================

exports.deleteGalleryPhoto = async (req, res) => {
  try {
    const businessId = req.user?.id;

    if (!businessId) {
      return res.status(401).json({
        success: false,
        message: "Business authentication required",
      });
    }

    const photo = await Gallery.findOneAndDelete({
      _id: req.params.id,
      business: businessId,
    });

    if (!photo) {
      return res.status(404).json({
        success: false,
        message: "Gallery photo not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Gallery photo deleted successfully",
    });
  } catch (error) {
    console.error("Delete Gallery Photo Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete gallery photo",
      error: error.message,
    });
  }
};

// ==========================================
// DELETE MULTIPLE GALLERY PHOTOS
// ==========================================

exports.deleteMultipleGalleryPhotos = async (req, res) => {
  try {
    const businessId = req.user?.id;

    if (!businessId) {
      return res.status(401).json({
        success: false,
        message: "Business authentication required",
      });
    }

    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Photo IDs are required",
      });
    }

    // Keep only valid MongoDB ObjectIds.
    const validIds = ids.filter((id) =>
      /^[0-9a-fA-F]{24}$/.test(String(id)),
    );

    if (validIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid gallery photo IDs were provided",
      });
    }

    const result = await Gallery.deleteMany({
      _id: { $in: validIds },
      business: businessId,
    });

    return res.status(200).json({
      success: true,
      message: `${result.deletedCount} gallery photo(s) deleted successfully`,
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error("Delete Multiple Gallery Photos Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete gallery photos",
      error: error.message,
    });
  }
};