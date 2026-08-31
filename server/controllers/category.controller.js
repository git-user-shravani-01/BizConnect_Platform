const mongoose = require("mongoose");

const Category = require("../models/Category");
const Business = require("../models/Business");
const Service = require("../models/Service");

let Product = null;

try {
  Product = require("../models/Product");
} catch (error) {
  console.log("Product model not found. Product counts will be 0.");
}

// ======================================================
// HELPERS
// ======================================================

const isObjectId = (value) => {
  return mongoose.Types.ObjectId.isValid(value);
};

const toBoolean = (value, fallback = true) => {
  if (value === undefined || value === null || value === "") {
    return fallback;
  }

  if (typeof value === "boolean") {
    return value;
  }

  return String(value).toLowerCase() === "true";
};

const makeSlug = (value) => {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

const fieldExists = (obj, field) => {
  return Object.prototype.hasOwnProperty.call(obj, field);
};

const getParentId = (item) => {
  if (!item) return null;

  return item.parentCategory || item.parent || item.parentId || null;
};

const isSubcategory = (item) => {
  return Boolean(getParentId(item));
};

// ======================================================
// NORMALIZE CATEGORY
// ======================================================

const normalizeCategory = (category) => {
  if (!category) return null;

  const item =
    typeof category.toObject === "function" ? category.toObject() : category;

  const parentId = getParentId(item);

  return {
    ...item,

    id: item._id,

    name: item.name || item.title || item.categoryName || "",

    slug:
      item.slug || makeSlug(item.name || item.title || item.categoryName || ""),

    description: item.description || "",

    image: item.image || item.icon || item.thumbnail || "",

    status: item.status !== false && item.isActive !== false,

    sortOrder: item.sortOrder ?? item.order ?? 0,

    parentCategory: parentId,

    parent: parentId,

    type: parentId ? "Subcategory" : "Category",

    itemsAssigned: Number(item.itemsAssigned ?? item.assignedItems ?? 0),
  };
};

// ======================================================
// ASSIGNMENT COUNTS
// ======================================================

const countAssignedByCategory = async (categoryIds) => {
  const validIds = categoryIds
    .filter(isObjectId)
    .map((id) => new mongoose.Types.ObjectId(id));

  const byCategory = new Map();

  validIds.forEach((id) => {
    byCategory.set(String(id), {
      businesses: 0,
      services: 0,
      products: 0,
    });
  });

  const totals = {
    businesses: 0,
    services: 0,
    products: 0,
  };

  if (!validIds.length) {
    return {
      byCategory,
      totals,
    };
  }

  // --------------------------------------------------
  // Find which category field exists in each model
  // --------------------------------------------------

  const findCategoryField = (Model, possibleFields) => {
    if (!Model || !Model.schema) {
      return null;
    }

    for (const field of possibleFields) {
      if (Model.schema.path(field)) {
        return field;
      }
    }

    return null;
  };

  const countModel = async (Model, possibleFields) => {
    const field = findCategoryField(Model, possibleFields);

    if (!field) {
      return [];
    }

    try {
      return await Model.aggregate([
        {
          $match: {
            [field]: {
              $in: validIds,
            },
          },
        },
        {
          $group: {
            _id: `$${field}`,
            count: {
              $sum: 1,
            },
          },
        },
      ]);
    } catch (error) {
      console.error(`Category count error for ${field}:`, error.message);

      return [];
    }
  };

  const [businessCounts, serviceCounts, productCounts] = await Promise.all([
    countModel(Business, [
      "category",
      "categoryId",
      "primaryCategory",
      "primaryCategoryId",
    ]),

    countModel(Service, ["category", "categoryId"]),

    countModel(Product, ["category", "categoryId"]),
  ]);

  // --------------------------------------------------
  // Business counts
  // --------------------------------------------------

  businessCounts.forEach((item) => {
    const key = String(item._id);
    const count = Number(item.count || 0);

    if (byCategory.has(key)) {
      byCategory.get(key).businesses = count;
    }

    totals.businesses += count;
  });

  // --------------------------------------------------
  // Service counts
  // --------------------------------------------------

  serviceCounts.forEach((item) => {
    const key = String(item._id);
    const count = Number(item.count || 0);

    if (byCategory.has(key)) {
      byCategory.get(key).services = count;
    }

    totals.services += count;
  });

  // --------------------------------------------------
  // Product counts
  // --------------------------------------------------

  productCounts.forEach((item) => {
    const key = String(item._id);
    const count = Number(item.count || 0);

    if (byCategory.has(key)) {
      byCategory.get(key).products = count;
    }

    totals.products += count;
  });

  return {
    byCategory,
    totals,
  };
};

// ======================================================
// CREATE CATEGORY
// ======================================================

exports.createCategory = async (req, res) => {
  try {
    const body = req.body || {};

    const name = String(
      body.name || body.title || body.categoryName || "",
    ).trim();

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
      });
    }

    const slug = String(body.slug || "").trim() || makeSlug(name);

    const existing = await Category.findOne({
      $or: [{ name }, { slug }],
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "A category with this name or slug already exists.",
      });
    }

    const data = {
      name,
      slug,
      image: body.image || body.icon || body.thumbnail || "",
      icon: body.icon || "",
      status: toBoolean(body.status, true),
    };

    /*
     * Your current Category schema does not define
     * description/sortOrder/parentCategory.
     *
     * We add them after creation so they are still
     * available in MongoDB.
     */

    const category = await Category.create(data);

    const updates = {};

    if (fieldExists(body, "description")) {
      updates.description = String(body.description || "").trim();
    }

    const sortOrder = Number(body.sortOrder ?? body.order ?? 0);

    updates.sortOrder = Number.isFinite(sortOrder) ? sortOrder : 0;

    await Category.updateOne(
      { _id: category._id },
      {
        $set: updates,
      },
    );

    const finalCategory = await Category.findById(category._id).lean();

    return res.status(201).json({
      success: true,
      message: "Category created successfully.",
      data: normalizeCategory(finalCategory),
    });
  } catch (error) {
    console.error("Create Category Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create category.",
    });
  }
};

// ======================================================
// CREATE SUBCATEGORY
// ======================================================

exports.createSubcategory = async (req, res) => {
  try {
    const body = req.body || {};

    const name = String(
      body.name || body.title || body.categoryName || "",
    ).trim();

    const parentCategory =
      body.parentCategory || body.parent || body.parentId || "";

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Subcategory name is required.",
      });
    }

    if (!parentCategory) {
      return res.status(400).json({
        success: false,
        message: "Parent category is required.",
      });
    }

    if (!isObjectId(parentCategory)) {
      return res.status(400).json({
        success: false,
        message: "Invalid parent category ID.",
      });
    }

    const parent = await Category.findById(parentCategory);

    if (!parent) {
      return res.status(404).json({
        success: false,
        message: "Parent category not found.",
      });
    }

    const slug =
      String(body.slug || "").trim() || makeSlug(`${parent.name}-${name}`);

    const existing = await Category.findOne({
      $or: [{ name }, { slug }],
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message:
          "A category/subcategory with this name or slug already exists.",
      });
    }

    const subcategory = await Category.create({
      name,
      slug,
      image: body.image || body.icon || body.thumbnail || "",
      icon: body.icon || "",
      status: toBoolean(body.status, true),
    });

    const sortOrder = Number(body.sortOrder ?? body.order ?? 0);

    await Category.updateOne(
      { _id: subcategory._id },
      {
        $set: {
          parentCategory: new mongoose.Types.ObjectId(parentCategory),

          parent: new mongoose.Types.ObjectId(parentCategory),

          description: String(body.description || "").trim(),

          sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
        },
      },
    );

    const finalSubcategory = await Category.findById(subcategory._id).lean();

    return res.status(201).json({
      success: true,
      message: "Subcategory created successfully.",
      data: normalizeCategory(finalSubcategory),
    });
  } catch (error) {
    console.error("Create Subcategory Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create subcategory.",
    });
  }
};

// ======================================================
// GET ALL CATEGORIES
// ======================================================

exports.getCategories = async (req, res) => {
  try {
    const {
      search = "",
      type = "all",
      status = "all",
      tab = "all",
      page = 1,
      limit = 10,
    } = req.query;

    const currentPage = Math.max(Number(page) || 1, 1);

    const pageLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);

    const filter = {};

    // --------------------------------------------------
    // Search
    // --------------------------------------------------

    if (String(search).trim()) {
      const regex = new RegExp(String(search).trim(), "i");

      filter.$or = [
        { name: regex },
        { slug: regex },
        { description: regex },
        { title: regex },
        { categoryName: regex },
      ];
    }

    // --------------------------------------------------
    // Status
    // --------------------------------------------------

    if (status === "active") {
      filter.status = true;
    }

    if (status === "inactive") {
      filter.status = false;
    }

    // --------------------------------------------------
    // Type
    // --------------------------------------------------

    if (type === "category" || type === "categories") {
      filter.parentCategory = {
        $in: [null, undefined],
      };
    }

    if (type === "subcategory" || type === "subcategories") {
      filter.parentCategory = {
        $exists: true,
        $ne: null,
      };
    }

    // --------------------------------------------------
    // Tab
    // --------------------------------------------------

    /*
     * Tabs are mainly UI filters.
     *
     * We keep the data compatible with:
     * all / business / service / product
     */

    const totalDocs = await Category.countDocuments(filter);

    const docs = await Category.find(filter)
      .sort({
        sortOrder: 1,
        createdAt: -1,
      })
      .skip((currentPage - 1) * pageLimit)
      .limit(pageLimit)
      .lean();

    // --------------------------------------------------
    // Assignment counts
    // --------------------------------------------------

    const allCategoryDocs = await Category.find({}).select("_id").lean();

    const allIds = allCategoryDocs.map((x) => String(x._id));

    const assigned = await countAssignedByCategory(allIds);

    // --------------------------------------------------
    // Build rows
    // --------------------------------------------------

    const rows = docs.map((doc) => {
      const row = normalizeCategory(doc);

      const counts = assigned.byCategory.get(String(doc._id)) || {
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

    // --------------------------------------------------
    // Global statistics
    // --------------------------------------------------

    const [
      totalCategories,
      activeCategories,
      inactiveCategories,
      totalSubcategories,
      activeSubcategories,
      inactiveSubcategories,
    ] = await Promise.all([
      Category.countDocuments({
        $or: [
          {
            parentCategory: {
              $exists: false,
            },
          },
          {
            parentCategory: null,
          },
        ],
      }),

      Category.countDocuments({
        status: true,
        $or: [
          {
            parentCategory: {
              $exists: false,
            },
          },
          {
            parentCategory: null,
          },
        ],
      }),

      Category.countDocuments({
        status: false,
        $or: [
          {
            parentCategory: {
              $exists: false,
            },
          },
          {
            parentCategory: null,
          },
        ],
      }),

      Category.countDocuments({
        parentCategory: {
          $exists: true,
          $ne: null,
        },
      }),

      Category.countDocuments({
        status: true,
        parentCategory: {
          $exists: true,
          $ne: null,
        },
      }),

      Category.countDocuments({
        status: false,
        parentCategory: {
          $exists: true,
          $ne: null,
        },
      }),
    ]);

    return res.status(200).json({
      success: true,

      data: rows,

      stats: {
        totalCategories,
        activeCategories,
        inactiveCategories,

        totalSubcategories,
        activeSubcategories,
        inactiveSubcategories,

        totalItemsAssigned:
          assigned.totals.businesses +
          assigned.totals.services +
          assigned.totals.products,

        businessesAssigned: assigned.totals.businesses,

        servicesAssigned: assigned.totals.services,

        productsAssigned: assigned.totals.products,

        pagination: {
          total: totalDocs,
          page: currentPage,
          limit: pageLimit,
          totalPages: Math.max(Math.ceil(totalDocs / pageLimit), 1),
        },
      },

      filters: {
        businesses: assigned.totals.businesses,

        services: assigned.totals.services,

        products: assigned.totals.products,
      },

      pagination: {
        total: totalDocs,
        page: currentPage,
        limit: pageLimit,
        totalPages: Math.max(Math.ceil(totalDocs / pageLimit), 1),
      },
    });
  } catch (error) {
    console.error("Get Admin Categories Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load categories.",
    });
  }
};

// ======================================================
// GET CATEGORY BY ID
// ======================================================

exports.getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isObjectId(id)) {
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

    const assigned = await countAssignedByCategory([String(category._id)]);

    const counts = assigned.byCategory.get(String(category._id)) || {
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
    console.error("Get Category By ID Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load category.",
    });
  }
};

// ======================================================
// UPDATE CATEGORY
// ======================================================

exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};

    if (!isObjectId(id)) {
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

    const name = String(body.name ?? category.name ?? "").trim();

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
      });
    }

    const update = {
      name,
      slug: String(body.slug || "").trim() || makeSlug(name),

      image: body.image ?? category.image ?? "",

      icon: body.icon ?? category.icon ?? "",

      status: toBoolean(body.status, category.status !== false),
    };

    await Category.updateOne(
      { _id: id },
      {
        $set: update,
      },
    );

    const extra = {};

    if (fieldExists(body, "description")) {
      extra.description = String(body.description || "").trim();
    }

    if (fieldExists(body, "sortOrder") || fieldExists(body, "order")) {
      const order = Number(body.sortOrder ?? body.order ?? 0);

      extra.sortOrder = Number.isFinite(order) ? order : 0;
    }

    if (Object.keys(extra).length) {
      await Category.updateOne(
        { _id: id },
        {
          $set: extra,
        },
      );
    }

    const updated = await Category.findById(id).lean();

    return res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      data: normalizeCategory(updated),
    });
  } catch (error) {
    console.error("Update Category Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update category.",
    });
  }
};

// ======================================================
// UPDATE SUBCATEGORY
// ======================================================

exports.updateSubcategory = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};

    if (!isObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subcategory ID.",
      });
    }

    const subcategory = await Category.findById(id);

    if (!subcategory) {
      return res.status(404).json({
        success: false,
        message: "Subcategory not found.",
      });
    }

    const name = String(body.name ?? subcategory.name ?? "").trim();

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Subcategory name is required.",
      });
    }

    const parentCategory =
      body.parentCategory ??
      body.parent ??
      body.parentId ??
      getParentId(subcategory);

    if (!parentCategory || !isObjectId(parentCategory)) {
      return res.status(400).json({
        success: false,
        message: "Valid parent category is required.",
      });
    }

    const parent = await Category.findById(parentCategory);

    if (!parent) {
      return res.status(404).json({
        success: false,
        message: "Parent category not found.",
      });
    }

    const order = Number(
      body.sortOrder ?? body.order ?? subcategory.sortOrder ?? 0,
    );

    await Category.updateOne(
      { _id: id },
      {
        $set: {
          name,

          slug:
            String(body.slug || "").trim() ||
            makeSlug(`${parent.name}-${name}`),

          image: body.image ?? subcategory.image ?? "",

          icon: body.icon ?? subcategory.icon ?? "",

          status: toBoolean(body.status, subcategory.status !== false),

          description: String(
            body.description ?? subcategory.description ?? "",
          ).trim(),

          parentCategory: new mongoose.Types.ObjectId(parentCategory),

          parent: new mongoose.Types.ObjectId(parentCategory),

          sortOrder: Number.isFinite(order) ? order : 0,
        },
      },
    );

    const updated = await Category.findById(id).lean();

    return res.status(200).json({
      success: true,
      message: "Subcategory updated successfully.",
      data: normalizeCategory(updated),
    });
  } catch (error) {
    console.error("Update Subcategory Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update subcategory.",
    });
  }
};

// ======================================================
// TOGGLE CATEGORY STATUS
// ======================================================

exports.toggleCategoryStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isObjectId(id)) {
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

    category.status = category.status === false;

    await category.save();

    return res.status(200).json({
      success: true,
      message: category.status
        ? "Category activated successfully."
        : "Category deactivated successfully.",
      data: normalizeCategory(category),
    });
  } catch (error) {
    console.error("Toggle Category Status Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update category status.",
    });
  }
};

// ======================================================
// TOGGLE SUBCATEGORY STATUS
// ======================================================

exports.toggleSubcategoryStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subcategory ID.",
      });
    }

    const subcategory = await Category.findById(id);

    if (!subcategory) {
      return res.status(404).json({
        success: false,
        message: "Subcategory not found.",
      });
    }

    subcategory.status = subcategory.status === false;

    await subcategory.save();

    return res.status(200).json({
      success: true,
      message: subcategory.status
        ? "Subcategory activated successfully."
        : "Subcategory deactivated successfully.",
      data: normalizeCategory(subcategory),
    });
  } catch (error) {
    console.error("Toggle Subcategory Status Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update subcategory status.",
    });
  }
};

// ======================================================
// DELETE CATEGORY
// ======================================================

exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isObjectId(id)) {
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

    const childCount = await Category.countDocuments({
      $or: [
        {
          parentCategory: id,
        },
        {
          parent: id,
        },
        {
          parentId: id,
        },
      ],
    });

    if (childCount > 0) {
      return res.status(400).json({
        success: false,
        message:
          "Cannot delete this category because it contains subcategories. Delete or move the subcategories first.",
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
      message: error.message || "Failed to delete category.",
    });
  }
};

// ======================================================
// DELETE SUBCATEGORY
// ======================================================

exports.deleteSubcategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subcategory ID.",
      });
    }

    const subcategory = await Category.findById(id);

    if (!subcategory) {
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
      message: error.message || "Failed to delete subcategory.",
    });
  }
};
