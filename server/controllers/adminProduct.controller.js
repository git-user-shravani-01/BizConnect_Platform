const Product = require("../models/Product");

exports.getProducts = async (req, res) => {
  try {
    const { search = "", status = "all", page = 1, limit = 10 } = req.query;
    const p = Math.max(Number(page) || 1, 1);
    const l = Math.max(Number(limit) || 10, 1);
    const query = {};

    if (search.trim())
      query.productName = { $regex: search.trim(), $options: "i" };
    if (status === "active") query.status = true;
    if (status === "inactive") query.status = false;

    const [total, data] = await Promise.all([
      Product.countDocuments(query),
      Product.find(query)
        .populate("category")
        .populate("business", "businessName email")
        .sort({ createdAt: -1 })
        .skip((p - 1) * l)
        .limit(l)
        .lean(),
    ]);

    return res.json({
      success: true,
      data,
      pagination: {
        total,
        page: p,
        limit: l,
        totalPages: Math.ceil(total / l),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load products",
    });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const data = await Product.findById(req.params.id)
      .populate("category")
      .populate("business", "businessName email")
      .lean();

    if (!data)
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });
    return res.json({ success: true, data });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const data = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate("category")
      .populate("business", "businessName email");

    if (!data)
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });
    return res.json({
      success: true,
      message: "Product updated successfully",
      data,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.toggleProductStatus = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product)
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });

    product.status =
      req.body.status === undefined
        ? !product.status
        : Boolean(req.body.status);

    await product.save();
    return res.json({
      success: true,
      message: "Product status updated",
      data: product,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const data = await Product.findByIdAndDelete(req.params.id);
    if (!data)
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });
    return res.json({ success: true, message: "Product deleted successfully" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
