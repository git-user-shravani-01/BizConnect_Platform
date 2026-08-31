const CMSPage = require("../models/CMSPage");

const SEED_PAGES = [
  [
    "About Us",
    "/about-us",
    "Company",
    "Published",
    "17 Jun 2025",
    "11:30 AM",
    "Admin",
  ],
  [
    "Contact Us",
    "/contact-us",
    "Company",
    "Published",
    "16 Jun 2025",
    "04:20 PM",
    "Admin",
  ],
  [
    "Terms & Conditions",
    "/terms-conditions",
    "Legal",
    "Published",
    "15 Jun 2025",
    "09:15 AM",
    "Admin",
  ],
  [
    "Privacy Policy",
    "/privacy-policy",
    "Legal",
    "Published",
    "17 Jun 2025",
    "10:45 AM",
    "Admin",
  ],
  [
    "Refund & Cancellation",
    "/refund-cancellation",
    "Legal",
    "Draft",
    "12 Jun 2025",
    "02:30 PM",
    "Editor",
  ],
  [
    "How It Works",
    "/how-it-works",
    "Help",
    "Published",
    "14 Jun 2025",
    "01:10 PM",
    "Admin",
  ],
  ["FAQs", "/faqs", "Help", "Published", "13 Jun 2025", "11:05 AM", "Editor"],
  [
    "Careers",
    "/careers",
    "Company",
    "Hidden",
    "10 Jun 2025",
    "05:20 PM",
    "Admin",
  ],
  [
    "Cookie Policy",
    "/cookie-policy",
    "Legal",
    "Published",
    "11 Jun 2025",
    "03:40 PM",
    "Admin",
  ],
  ["Sitemap", "/sitemap", "SEO", "Hidden", "09 Jun 2025", "12:15 PM", "Editor"],
];

function userName(req) {
  return (
    req.user?.name ||
    req.user?.fullName ||
    req.user?.email ||
    (req.user?.role === "admin" ? "Admin" : "Admin")
  );
}

function slugify(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function seedIfEmpty() {
  const count = await CMSPage.countDocuments();
  if (count > 0) return;
  const now = new Date();
  const docs = SEED_PAGES.map(
    ([title, slug, category, status, date, time, by]) => ({
      title,
      slug: slug.replace(/^\//, ""),
      category,
      status,
      visibility:
        status === "Hidden" ? "Hidden from website" : "Visible on website",
      description:
        title === "About Us"
          ? "The About Us page provides information about BizConnect India, our mission, vision and values."
          : `${title} page content for the BizConnect India website.`,
      createdBy: by,
      updatedBy: by,
      createdAt: now,
      updatedAt: now,
    }),
  );
  await CMSPage.insertMany(docs, { ordered: false });
}

exports.getPages = async (req, res) => {
  try {
    await seedIfEmpty();

    const {
      page = 1,
      limit = 10,
      search = "",
      status = "",
      category = "",
      createdBy = "",
    } = req.query;

    const currentPage = Math.max(Number(page) || 1, 1);
    const pageLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);
    const filter = {};

    if (search) {
      const rx = new RegExp(
        String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i",
      );
      filter.$or = [{ title: rx }, { slug: rx }, { description: rx }];
    }
    if (status && status !== "All Status") filter.status = status;
    if (category && category !== "All Categories") filter.category = category;
    if (createdBy && createdBy !== "All Users") filter.updatedBy = createdBy;

    const [
      pages,
      total,
      totalPages,
      published,
      hidden,
      draft,
      categories,
      users,
      latest,
    ] = await Promise.all([
      CMSPage.find(filter)
        .sort({ updatedAt: -1 })
        .skip((currentPage - 1) * pageLimit)
        .limit(pageLimit)
        .lean(),
      CMSPage.countDocuments(filter),
      CMSPage.countDocuments(filter),
      CMSPage.countDocuments({ status: "Published" }),
      CMSPage.countDocuments({ status: "Hidden" }),
      CMSPage.countDocuments({ status: "Draft" }),
      CMSPage.distinct("category"),
      CMSPage.distinct("updatedBy"),
      CMSPage.findOne().sort({ updatedAt: -1 }).lean(),
    ]);

    const totalCount = await CMSPage.countDocuments();
    const pagesTotal = Math.max(1, Math.ceil(total / pageLimit));

    return res.json({
      success: true,
      data: {
        pages,
        stats: {
          totalPages: totalCount,
          publishedPages: published,
          hiddenPages: hidden,
          draftPages: draft,
          activePages: published,
          lastUpdated: latest?.updatedAt || null,
          lastUpdatedBy: latest?.updatedBy || "Admin",
          lastUpdatedPage: latest?.title || "Privacy Policy",
        },
        filters: {
          categories: ["All Categories", ...categories.filter(Boolean).sort()],
          users: ["All Users", ...users.filter(Boolean).sort()],
          statuses: ["All Status", "Published", "Draft", "Hidden"],
        },
        pagination: {
          total,
          page: currentPage,
          limit: pageLimit,
          totalPages: pagesTotal,
        },
      },
    });
  } catch (error) {
    console.error("CMS getPages error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch CMS pages",
      error: error.message,
    });
  }
};

exports.getPageById = async (req, res) => {
  try {
    await seedIfEmpty();
    const page = await CMSPage.findById(req.params.id).lean();
    if (!page)
      return res
        .status(404)
        .json({ success: false, message: "Page not found" });
    return res.json({ success: true, data: page });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch page",
      error: error.message,
    });
  }
};

exports.createPage = async (req, res) => {
  try {
    const title = String(req.body?.title || "").trim();
    if (!title)
      return res
        .status(400)
        .json({ success: false, message: "Page title is required" });

    let slug = slugify(req.body?.slug || title);
    const exists = await CMSPage.findOne({ slug });
    if (exists) slug = `${slug}-${Date.now().toString().slice(-6)}`;

    const by = userName(req);
    const page = await CMSPage.create({
      title,
      slug,
      category: req.body?.category || "Company",
      status: req.body?.status || "Draft",
      visibility:
        req.body?.status === "Hidden"
          ? "Hidden from website"
          : "Visible on website",
      description: req.body?.description || "",
      content: req.body?.content || "",
      createdBy: by,
      updatedBy: by,
    });

    return res.status(201).json({
      success: true,
      message: "Page created successfully",
      data: page,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to create page",
      error: error.message,
    });
  }
};

exports.updatePage = async (req, res) => {
  try {
    const page = await CMSPage.findById(req.params.id);
    if (!page)
      return res
        .status(404)
        .json({ success: false, message: "Page not found" });

    const allowed = [
      "title",
      "slug",
      "category",
      "status",
      "description",
      "content",
    ];
    allowed.forEach((key) => {
      if (req.body?.[key] !== undefined) page[key] = req.body[key];
    });

    if (req.body?.slug !== undefined) page.slug = slugify(req.body.slug);
    if (req.body?.status !== undefined) {
      page.visibility =
        req.body.status === "Hidden"
          ? "Hidden from website"
          : "Visible on website";
    }
    page.updatedBy = userName(req);
    await page.save();

    return res.json({
      success: true,
      message: "Page updated successfully",
      data: page,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to update page",
      error: error.message,
    });
  }
};

exports.toggleStatus = async (req, res) => {
  try {
    const page = await CMSPage.findById(req.params.id);
    if (!page)
      return res
        .status(404)
        .json({ success: false, message: "Page not found" });

    const next = page.status === "Published" ? "Hidden" : "Published";
    page.status = next;
    page.visibility =
      next === "Hidden" ? "Hidden from website" : "Visible on website";
    page.updatedBy = userName(req);
    await page.save();

    return res.json({
      success: true,
      message: `Page ${next.toLowerCase()} successfully`,
      data: page,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to change page status",
      error: error.message,
    });
  }
};

exports.duplicatePage = async (req, res) => {
  try {
    const source = await CMSPage.findById(req.params.id).lean();
    if (!source)
      return res
        .status(404)
        .json({ success: false, message: "Page not found" });

    const by = userName(req);
    const copy = await CMSPage.create({
      ...source,
      _id: undefined,
      title: `${source.title} Copy`,
      slug: `${source.slug}-copy-${Date.now().toString().slice(-5)}`,
      status: "Draft",
      visibility: "Visible on website",
      createdBy: by,
      updatedBy: by,
      createdAt: undefined,
      updatedAt: undefined,
    });

    return res.status(201).json({
      success: true,
      message: "Page duplicated successfully",
      data: copy,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to duplicate page",
      error: error.message,
    });
  }
};

exports.deletePage = async (req, res) => {
  try {
    const page = await CMSPage.findByIdAndDelete(req.params.id);
    if (!page)
      return res
        .status(404)
        .json({ success: false, message: "Page not found" });
    return res.json({ success: true, message: "Page deleted successfully" });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to delete page",
      error: error.message,
    });
  }
};
