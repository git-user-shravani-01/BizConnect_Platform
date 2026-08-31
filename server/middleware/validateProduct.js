module.exports = (req, res, next) => {
  const { productName, slug, price, category, business } = req.body;

  if (!productName) {
    return res.status(400).json({
      success: false,
      message: "Product name is required",
    });
  }

  if (!slug) {
    return res.status(400).json({
      success: false,
      message: "Slug is required",
    });
  }

  if (!price) {
    return res.status(400).json({
      success: false,
      message: "Price is required",
    });
  }

  if (!category) {
    return res.status(400).json({
      success: false,
      message: "Category is required",
    });
  }

  if (!business) {
    return res.status(400).json({
      success: false,
      message: "Business is required",
    });
  }

  next();
};
