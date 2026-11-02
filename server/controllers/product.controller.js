const Product = require("../models/Product");
const uploadToCloudinary = require("../utils/uploadToCloudinary");

// ==========================================
// HELPER
// ==========================================

const createSlug = (value) => {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

const calculateDiscount = (price, originalPrice) => {
  const currentPrice = Number(price);
  const oldPrice = Number(originalPrice);

  if (!oldPrice || oldPrice <= currentPrice) {
    return 0;
  }

  return Math.round(((oldPrice - currentPrice) / oldPrice) * 100);
};

// ==========================================
// CREATE PRODUCT
// ==========================================

exports.createProduct = async (req, res) => {
  try {
    const businessId = req.user?.id;

    if (!businessId) {
      return res.status(401).json({
        success: false,
        message: "Business authentication required",
      });
    }

    let imageUrls = [];

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const uploadedImage = await uploadToCloudinary(file, "products");

        imageUrls.push(uploadedImage.secure_url);
      }
    }

    const {
      productName,
      category,
      description,
      brand,
      sku,
      price,
      originalPrice,
      discount,
      stock,
      availability,
      status,
    } = req.body;

    if (!productName || !category || price === undefined) {
      return res.status(400).json({
        success: false,
        message: "Product name, category and price are required",
      });
    }

    const slug = `${createSlug(productName)}-${Date.now()}`;

    const product = await Product.create({
      productName,
      slug,
      category,
      business: businessId,
      description: description || "",
      brand: brand || "",
      sku: sku || undefined,
      images: imageUrls,
      price: Number(price),
      originalPrice: Number(originalPrice || 0),
      discount:
        discount !== undefined
          ? Number(discount)
          : calculateDiscount(price, originalPrice),
      stock: Number(stock || 0),
      availability: availability || "In Stock",
      status:
        status === undefined ? true : status === true || status === "true",
    });

    const populatedProduct = await Product.findById(product._id)
      .populate("category")
      .populate("business");

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: populatedProduct,
    });
  } catch (error) {
    console.error("Create Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// ==========================================
// GET BUSINESS PRODUCTS
// ==========================================

exports.getBusinessProducts = async (req, res) => {
  try {
    const businessId = req.user?.id;

    if (!businessId) {
      return res.status(401).json({
        success: false,
        message: "Business authentication required",
      });
    }

    const {
      search = "",
      category = "all",
      status = "all",
      stockStatus = "all",
      page = 1,
      limit = 7,
    } = req.query;

    const currentPage = Math.max(Number(page), 1);
    const pageLimit = Math.max(Number(limit), 1);

    const query = {
      business: businessId,
    };

    // ==========================================
    // SEARCH
    // ==========================================

    if (search.trim()) {
      query.$or = [
        {
          productName: {
            $regex: search.trim(),
            $options: "i",
          },
        },
        {
          sku: {
            $regex: search.trim(),
            $options: "i",
          },
        },
        {
          brand: {
            $regex: search.trim(),
            $options: "i",
          },
        },
      ];
    }

    // ==========================================
    // CATEGORY
    // ==========================================

    if (category !== "all") {
      query.category = category;
    }

    // ==========================================
    // STATUS
    // ==========================================

    if (status === "active") {
      query.status = true;
    }

    if (status === "inactive") {
      query.status = false;
    }

    // ==========================================
    // STOCK STATUS
    // ==========================================

    if (stockStatus === "in-stock") {
      query.availability = "In Stock";
    }

    if (stockStatus === "limited") {
      query.availability = "Limited Stock";
    }

    if (stockStatus === "out-of-stock") {
      query.availability = "Out of Stock";
    }

    const total = await Product.countDocuments(query);

    const products = await Product.find(query)
      .populate("category")
      .sort({ updatedAt: -1 })
      .skip((currentPage - 1) * pageLimit)
      .limit(pageLimit);

    // ==========================================
    // DASHBOARD STATISTICS
    // ==========================================

    const [totalProducts, activeProducts, inactiveProducts, totalViewsResult] =
      await Promise.all([
        Product.countDocuments({
          business: businessId,
        }),

        Product.countDocuments({
          business: businessId,
          status: true,
        }),

        Product.countDocuments({
          business: businessId,
          status: false,
        }),

        Product.aggregate([
          {
            $match: {
              business: businessId,
            },
          },
          {
            $group: {
              _id: null,
              totalViews: {
                $sum: "$views",
              },
            },
          },
        ]),
      ]);

    const totalViews =
      totalViewsResult.length > 0 ? totalViewsResult[0].totalViews : 0;

    // ==========================================
    // CATEGORY OPTIONS
    // ==========================================

    const categoryProducts = await Product.find({
      business: businessId,
    })
      .populate("category", "name")
      .select("category");

    const categoryMap = new Map();

    categoryProducts.forEach((product) => {
      if (product.category?._id) {
        categoryMap.set(String(product.category._id), product.category);
      }
    });

    const categories = Array.from(categoryMap.values());

    return res.status(200).json({
      success: true,
      data: products,
      pagination: {
        total,
        page: currentPage,
        limit: pageLimit,
        totalPages: Math.ceil(total / pageLimit),
      },
      stats: {
        totalProducts,
        activeProducts,
        inactiveProducts,
        totalViews,
      },
      categories,
    });
  } catch (error) {
    console.error("Get Business Products Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch business products",
      error: error.message,
    });
  }
};

// ==========================================
// GET ALL PRODUCTS
// ==========================================
// Keep this for public/user-side product listing.

exports.getProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .populate("category")
      .populate("business")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    console.error("Get Products Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// ==========================================
// GET PRODUCT BY ID
// ==========================================

exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("category")
      .populate("business");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error("Get Product By ID Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// ==========================================
// GET PRODUCT BY SLUG
// ==========================================

exports.getProductBySlug = async (req, res) => {
  try {
    const product = await Product.findOne({
      slug: req.params.slug,
    })
      .populate("category")
      .populate("business");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error("Get Product By Slug Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// ==========================================
// UPDATE BUSINESS PRODUCT
// ==========================================

exports.updateProduct = async (req, res) => {
  try {
    const businessId = req.user?.id;

    if (!businessId) {
      return res.status(401).json({
        success: false,
        message: "Business authentication required",
      });
    }

    const existingProduct = await Product.findOne({
      _id: req.params.id,
      business: businessId,
    });

    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        message: "Product not found for this business",
      });
    }

    const updateData = { ...req.body };
    // A business may edit its own product fields, never ownership or database identifiers.
    delete updateData.business;
    delete updateData._id;
    delete updateData.slug;
    delete updateData.createdAt;
    delete updateData.updatedAt;

    if (req.body.price !== undefined) {
      updateData.price = Number(req.body.price);
    }

    if (req.body.originalPrice !== undefined) {
      updateData.originalPrice = Number(req.body.originalPrice);
    }

    if (req.body.discount === undefined && req.body.price !== undefined) {
      updateData.discount = calculateDiscount(
        req.body.price,
        req.body.originalPrice || existingProduct.originalPrice,
      );
    }

    if (req.body.stock !== undefined) {
      updateData.stock = Number(req.body.stock);
    }

    if (req.files && req.files.length > 0) {
      const imageUrls = [];

      for (const file of req.files) {
        const uploadedImage = await uploadToCloudinary(file, "products");

        imageUrls.push(uploadedImage.secure_url);
      }

      updateData.images = imageUrls;
    }

    const product = await Product.findOneAndUpdate(
      {
        _id: req.params.id,
        business: businessId,
      },
      updateData,
      {
        new: true,
        runValidators: true,
      },
    )
      .populate("category")
      .populate("business");

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: product,
    });
  } catch (error) {
    console.error("Update Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// ==========================================
// DELETE BUSINESS PRODUCT
// ==========================================

exports.deleteProduct = async (req, res) => {
  try {
    const businessId = req.user?.id;

    if (!businessId) {
      return res.status(401).json({
        success: false,
        message: "Business authentication required",
      });
    }

    const product = await Product.findOneAndDelete({
      _id: req.params.id,
      business: businessId,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found for this business",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Delete Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};