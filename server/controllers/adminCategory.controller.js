const mongoose = require("mongoose");
const Category = require("../models/Category");

// ======================================================
// HELPERS
// ======================================================

const idOf = (value) => {
  if (!value) return "";
  return String(value._id || value.id || value);
};

const nameOf = (value) => {
  if (!value) return "";
  return String(value.name || value.categoryName || value);
};

const toBoolean = (value, defaultValue = true) => {
  if (value === undefined || value === null || value === "") {
    return defaultValue;
  }

  if (typeof value === "boolean") {
    return value;
  }

  return String(value).toLowerCase() !== "false";
};

const toNumber = (value, defaultValue = 0) => {
  const number = Number(value);

  return Number.isFinite(number) ? number : defaultValue;
};

const makeSlug = (name) => {
  return String(name || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

// ======================================================
// CHECK WHETHER CATEGORY MODEL SUPPORTS OPTIONAL FIELDS
// ======================================================

const hasPath = (path) => {
  return Boolean(Category.schema.path(path));
};

// ======================================================
// NORMALIZE CATEGORY
// ======================================================

const normalizeCategory = (doc) => {
  const x = doc?.toObject ? doc.toObject() : doc;

  const parent = x.parentCategory || x.parent || x.parentId || null;

  return {
    ...x,

    _id: x._id,
    id: x._id,

    name: x.name || x.categoryName || "",

    slug: x.slug || makeSlug(x.name || x.categoryName || ""),

    description: x.description || "",

    image: x.image || x.icon || x.thumbnail || "",

    icon: x.icon || "",

    status: x.status !== undefined ? x.status !== false : x.isActive !== false,

    type: parent ? "Subcategory" : "Category",

    parentCategory: parent
      ? {
          _id: idOf(parent),
          name: nameOf(parent),
        }
      : null,

    parentCategoryId: parent ? idOf(parent) : null,

    sortOrder: x.sortOrder ?? x.order ?? 0,

    itemsAssigned: Number(x.itemsAssigned ?? x.assignedItems ?? 0),

    businessesAssigned: Number(x.businessesAssigned ?? 0),

    servicesAssigned: Number(x.servicesAssigned ?? 0),

    productsAssigned: Number(x.productsAssigned ?? 0),
  };
};

// ======================================================
// COUNT ITEMS ASSIGNED TO CATEGORY
// ======================================================

const countAssignedByCategory = async (categoryIds) => {
  const result = new Map();

  categoryIds.forEach((id) => {
    result.set(String(id), {
      businesses: 0,
      services: 0,
      products: 0,
    });
  });

  const models = [
    {
      key: "businesses",
      modelName: "Business",
    },
    {
      key: "services",
      modelName: "Service",
    },
    {
      key: "products",
      modelName: "Product",
    },
  ];

  for (const item of models) {
    const Model = mongoose.models[item.modelName];

    if (!Model) {
      continue;
    }

    try {
      const rows = await Model.aggregate([
        {
          $match: {
            $or: [
              {
                category: {
                  $in: categoryIds.map((id) => new mongoose.Types.ObjectId(id)),
                },
              },
              {
                categoryId: {
                  $in: categoryIds.map((id) => new mongoose.Types.ObjectId(id)),
                },
              },
            ],
          },
        },
        {
          $project: {
            category: 1,
            categoryId: 1,
          },
        },
      ]);

      rows.forEach((row) => {
        const category = row.category || row.categoryId;

        if (!category) return;

        const key = String(category);

        if (!result.has(key)) {
          result.set(key, {
            businesses: 0,
            services: 0,
            products: 0,
          });
        }

        result.get(key)[item.key] += 1;
      });
    } catch (error) {
      console.log(`Count ${item.modelName} skipped:`, error.message);
    }
  }

  return result;
};

// ======================================================
// CREATE CATEGORY
// ======================================================

const createCategory = async (req, res) => {
  try {
    const body = req.body || {};

    const name = String(body.name || "").trim();

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
      });
    }

    const slug = body.slug || makeSlug(name);

    const existing = await Category.findOne({
      $or: [{ name }, { slug }],
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Category with this name already exists.",
      });
    }

    const data = {
      name,
      slug,
      image: body.image || "",
      icon: body.icon || "",
      status: toBoolean(body.status, true),
    };

    // Add optional fields only if the schema supports them
    if (hasPath("description")) {
      data.description = body.description || "";
    }

    if (hasPath("sortOrder")) {
      data.sortOrder = toNumber(body.sortOrder ?? body.order, 0);
    }

    if (hasPath("order")) {
      data.order = toNumber(body.order ?? body.sortOrder, 0);
    }

    if (hasPath("parentCategory")) {
      data.parentCategory = body.parentCategory || null;
    }

    if (hasPath("parent")) {
      data.parent = body.parentCategory || body.parent || null;
    }

    if (hasPath("parentId")) {
      data.parentId = body.parentCategory || body.parentId || null;
    }

    const category = await Category.create(data);

    return res.status(201).json({
      success: true,
      message: "Category created successfully.",
      data: normalizeCategory(category),
    });
  } catch (error) {
    console.error("Create Category Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================================================
// CREATE SUBCATEGORY
// ======================================================

const createSubcategory = async (req, res) => {
  try {
    const body = req.body || {};

    const name = String(body.name || "").trim();

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Subcategory name is required.",
      });
    }

    const parentId = body.parentCategory || body.parent || body.parentId;

    if (!parentId) {
      return res.status(400).json({
        success: false,
        message: "Parent category is required.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(parentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid parent category ID.",
      });
    }

    const parent = await Category.findById(parentId);

    if (!parent) {
      return res.status(404).json({
        success: false,
        message: "Parent category not found.",
      });
    }

    const slug = body.slug || makeSlug(name);

    const data = {
      name,
      slug,
      image: body.image || "",
      icon: body.icon || "",
      status: toBoolean(body.status, true),
    };

    if (hasPath("description")) {
      data.description = body.description || "";
    }

    if (hasPath("sortOrder")) {
      data.sortOrder = toNumber(body.sortOrder ?? body.order, 0);
    }

    if (hasPath("order")) {
      data.order = toNumber(body.order ?? body.sortOrder, 0);
    }

    if (hasPath("parentCategory")) {
      data.parentCategory = parentId;
    }

    if (hasPath("parent")) {
      data.parent = parentId;
    }

    if (hasPath("parentId")) {
      data.parentId = parentId;
    }

    const subcategory = await Category.create(data);

    return res.status(201).json({
      success: true,
      message: "Subcategory created successfully.",
      data: normalizeCategory(subcategory),
    });
  } catch (error) {
    console.error("Create Subcategory Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================================================
// GET ALL CATEGORIES
// ======================================================

const getCategories = async (req, res) => {
  try {
    const {
      search = "",
      type = "",
      status = "",
      page = 1,
      limit = 10,
    } = req.query;

    const currentPage = Math.max(Number(page) || 1, 1);

    const pageLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);

    const filter = {};

    // Search
    if (String(search).trim()) {
      const searchRegex = new RegExp(String(search).trim(), "i");

      filter.$or = [{ name: searchRegex }, { slug: searchRegex }];
    }

    // Status
    if (status && status !== "All" && status !== "All Status") {
      filter.status = String(status).toLowerCase() === "active";
    }

    // Get all documents first so parent/subcategory
    // hierarchy can be built safely.
    let docs = await Category.find(filter).lean();

    // Sort by sortOrder/order/createdAt
    docs.sort((a, b) => {
      const aOrder = Number(a.sortOrder ?? a.order ?? 0);

      const bOrder = Number(b.sortOrder ?? b.order ?? 0);

      if (aOrder !== bOrder) {
        return aOrder - bOrder;
      }

      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });

    const normalized = docs.map(normalizeCategory);

    // Determine type
    let filtered = normalized;

    if (type && type !== "All" && type !== "All Types") {
      filtered = filtered.filter(
        (item) =>
          String(item.type).toLowerCase() === String(type).toLowerCase(),
      );
    }

    // Count assigned items
    const allIds = docs.map((x) => x._id);

    const assigned = await countAssignedByCategory(allIds);

    filtered = filtered.map((row) => {
      const counts = assigned.get(String(row._id)) || {
        businesses: 0,
        services: 0,
        products: 0,
      };

      return {
        ...row,

        itemsAssigned: counts.businesses + counts.services + counts.products,

        businessesAssigned: counts.businesses,

        servicesAssigned: counts.services,

        productsAssigned: counts.products,
      };
    });

    // Pagination
    const total = filtered.length;

    const totalPages = Math.max(Math.ceil(total / pageLimit), 1);

    const start = (currentPage - 1) * pageLimit;

    const paginated = filtered.slice(start, start + pageLimit);

    // Stats
    const allCategories = normalized.filter((x) => !x.parentCategoryId);

    const allSubcategories = normalized.filter((x) =>
      Boolean(x.parentCategoryId),
    );

    const activeCategories = allCategories.filter((x) => x.status).length;

    const inactiveCategories = allCategories.length - activeCategories;

    const activeSubcategories = allSubcategories.filter((x) => x.status).length;

    const inactiveSubcategories = allSubcategories.length - activeSubcategories;

    let totalBusinesses = 0;
    let totalServices = 0;
    let totalProducts = 0;

    filtered.forEach((item) => {
      totalBusinesses += Number(item.businessesAssigned || 0);

      totalServices += Number(item.servicesAssigned || 0);

      totalProducts += Number(item.productsAssigned || 0);
    });

    // Parent categories for dropdown
    const parentCategories = allCategories.map((x) => ({
      _id: x._id,
      id: x._id,
      name: x.name,
      slug: x.slug,
      status: x.status,
    }));

    return res.status(200).json({
      success: true,

      data: paginated,

      stats: {
        totalCategories: allCategories.length,

        activeCategories: activeCategories,

        inactiveCategories: inactiveCategories,

        totalSubcategories: allSubcategories.length,

        activeSubcategories: activeSubcategories,

        inactiveSubcategories: inactiveSubcategories,

        totalItemsAssigned: totalBusinesses + totalServices + totalProducts,

        businesses: totalBusinesses,

        services: totalServices,

        products: totalProducts,
      },

      filters: {
        categories: parentCategories,

        types: ["All", "Category", "Subcategory"],

        statuses: ["All", "Active", "Inactive"],
      },

      pagination: {
        total,
        page: currentPage,
        limit: pageLimit,
        totalPages,
      },
    });
  } catch (error) {
    console.error("Get Categories Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================================================
// GET CATEGORY BY ID
// ======================================================

const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const category = await Category.findById(id).lean();

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    const assigned = await countAssignedByCategory([category._id]);

    const counts = assigned.get(String(category._id)) || {
      businesses: 0,
      services: 0,
      products: 0,
    };

    const data = {
      ...normalizeCategory(category),

      itemsAssigned: counts.businesses + counts.services + counts.products,

      businessesAssigned: counts.businesses,

      servicesAssigned: counts.services,

      productsAssigned: counts.products,
    };

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Get Category Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================================================
// UPDATE CATEGORY
// ======================================================

const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    if (body.name !== undefined) {
      category.name = String(body.name).trim();

      if (!body.slug) {
        category.slug = makeSlug(category.name);
      }
    }

    if (body.slug !== undefined) {
      category.slug = String(body.slug).trim();
    }

    if (body.image !== undefined) {
      category.image = body.image || "";
    }

    if (body.icon !== undefined) {
      category.icon = body.icon || "";
    }

    if (body.status !== undefined) {
      category.status = toBoolean(body.status);
    }

    if (body.description !== undefined && hasPath("description")) {
      category.description = body.description || "";
    }

    if (body.sortOrder !== undefined && hasPath("sortOrder")) {
      category.sortOrder = toNumber(body.sortOrder);
    }

    if (body.order !== undefined && hasPath("order")) {
      category.order = toNumber(body.order);
    }

    await category.save();

    return res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      data: normalizeCategory(category),
    });
  } catch (error) {
    console.error("Update Category Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================================================
// UPDATE SUBCATEGORY
// ======================================================

const updateSubcategory = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subcategory ID.",
      });
    }

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Subcategory not found.",
      });
    }

    if (body.name !== undefined) {
      category.name = String(body.name).trim();

      if (!body.slug) {
        category.slug = makeSlug(category.name);
      }
    }

    if (body.slug !== undefined) {
      category.slug = String(body.slug).trim();
    }

    if (body.image !== undefined) {
      category.image = body.image || "";
    }

    if (body.icon !== undefined) {
      category.icon = body.icon || "";
    }

    if (body.status !== undefined) {
      category.status = toBoolean(body.status);
    }

    if (body.description !== undefined && hasPath("description")) {
      category.description = body.description || "";
    }

    if (body.sortOrder !== undefined && hasPath("sortOrder")) {
      category.sortOrder = toNumber(body.sortOrder);
    }

    if (body.order !== undefined && hasPath("order")) {
      category.order = toNumber(body.order);
    }

    const parentId = body.parentCategory || body.parent || body.parentId;

    if (parentId) {
      if (!mongoose.Types.ObjectId.isValid(parentId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid parent category ID.",
        });
      }

      const parent = await Category.findById(parentId);

      if (!parent) {
        return res.status(404).json({
          success: false,
          message: "Parent category not found.",
        });
      }

      if (hasPath("parentCategory")) {
        category.parentCategory = parentId;
      }

      if (hasPath("parent")) {
        category.parent = parentId;
      }

      if (hasPath("parentId")) {
        category.parentId = parentId;
      }
    }

    await category.save();

    return res.status(200).json({
      success: true,
      message: "Subcategory updated successfully.",
      data: normalizeCategory(category),
    });
  } catch (error) {
    console.error("Update Subcategory Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================================================
// TOGGLE CATEGORY STATUS
// ======================================================

const toggleCategoryStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    category.status = !category.status;

    await category.save();

    return res.status(200).json({
      success: true,
      message: `Category ${
        category.status ? "activated" : "deactivated"
      } successfully.`,
      data: normalizeCategory(category),
    });
  } catch (error) {
    console.error("Toggle Category Status Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================================================
// TOGGLE SUBCATEGORY STATUS
// ======================================================

const toggleSubcategoryStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Subcategory not found.",
      });
    }

    category.status = !category.status;

    await category.save();

    return res.status(200).json({
      success: true,
      message: `Subcategory ${
        category.status ? "activated" : "deactivated"
      } successfully.`,
      data: normalizeCategory(category),
    });
  } catch (error) {
    console.error("Toggle Subcategory Status Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================================================
// DELETE CATEGORY
// ======================================================

const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    // Delete children if parent field exists
    const parentConditions = [];

    if (hasPath("parentCategory")) {
      parentConditions.push({
        parentCategory: id,
      });
    }

    if (hasPath("parent")) {
      parentConditions.push({
        parent: id,
      });
    }

    if (hasPath("parentId")) {
      parentConditions.push({
        parentId: id,
      });
    }

    if (parentConditions.length) {
      await Category.deleteMany({
        $or: parentConditions,
      });
    }

    await Category.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Category Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================================================
// DELETE SUBCATEGORY
// ======================================================

const deleteSubcategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Subcategory not found.",
      });
    }

    await Category.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Subcategory deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Subcategory Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================================================
// EXPORTS
// ======================================================

module.exports = {
  getCategories,
  getCategoryById,

  createCategory,
  createSubcategory,

  updateCategory,
  updateSubcategory,

  toggleCategoryStatus,
  toggleSubcategoryStatus,

  deleteCategory,
  deleteSubcategory,
};
