"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FiDownload,
  FiEdit2,
  FiEye,
  FiFilter,
  FiFolder,
  FiMoreHorizontal,
  FiPauseCircle,
  FiPackage,
  FiPlus,
  FiSearch,
  FiTrash2,
  FiCopy,
  FiCheckCircle,
  FiX,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";

import DashboardLayout from "@/components/BusinessDashboard/Layout/DashboardLayout";

import {
  getBusinessProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "@/services/businessProductService";

import "./ProductsPage.css";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const EMPTY_FORM = {
  productName: "",
  category: "",
  brand: "",
  sku: "",
  price: "",
  originalPrice: "",
  stock: "",
  availability: "In Stock",
  description: "",
  status: true,
};

const DEFAULT_STATS = {
  totalProducts: 0,
  activeProducts: 0,
  inactiveProducts: 0,
  totalViews: 0,
};

const DEFAULT_PAGINATION = {
  total: 0,
  page: 1,
  limit: 7,
  totalPages: 1,
};

const getToken = () => {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem("businessToken");
};

const fetchCategories = async () => {
  const token = getToken();

  const response = await fetch(`${API_URL}/categories`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {}),
    },
    credentials: "include",
  });

  let result = {};

  try {
    result = await response.json();
  } catch {
    result = {};
  }

  if (!response.ok || !result?.success) {
    throw new Error(result?.message || "Unable to fetch categories");
  }

  return result;
};

export default function ProductsPage() {
  const router = useRouter();

  // ==========================================
  // STATE
  // ==========================================

  const [products, setProducts] = useState([]);

  const [stats, setStats] = useState(DEFAULT_STATS);

  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [categoriesLoading, setCategoriesLoading] = useState(false);

  const [search, setSearch] = useState("");

  const [category, setCategory] = useState("all");

  const [status, setStatus] = useState("all");

  const [stockStatus, setStockStatus] = useState("all");

  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState(DEFAULT_PAGINATION);

  const [showProductModal, setShowProductModal] = useState(false);

  const [editingProduct, setEditingProduct] = useState(null);

  const [form, setForm] = useState(EMPTY_FORM);

  const [message, setMessage] = useState("");

  // ==========================================
  // LOAD CATEGORIES
  // ==========================================

  const loadCategories = async () => {
    try {
      setCategoriesLoading(true);

      const result = await fetchCategories();

      setCategories(result?.data || []);
    } catch (error) {
      console.error("Category Loading Error:", error);

      setCategories([]);

      if (error?.message?.toLowerCase().includes("authentication")) {
       router.push("/auth/login");
      }
    } finally {
      setCategoriesLoading(false);
    }
  };

  // ==========================================
  // LOAD PRODUCTS
  // ==========================================

  const loadProducts = async () => {
    try {
      setLoading(true);
      setMessage("");

      // Get all business products first.
      // Search/category filtering is handled below in the page.
      const result = await getBusinessProducts({
        page: 1,
        limit: 1000,
      });

      setProducts(result.data || []);

      setStats(
        result.stats || {
          totalProducts: 0,
          activeProducts: 0,
          inactiveProducts: 0,
          totalViews: 0,
        },
      );

      setPagination({
        total: result.data?.length || 0,
        page: 1,
        limit: 7,
        totalPages: Math.max(1, Math.ceil((result.data?.length || 0) / 7)),
      });
    } catch (error) {
      console.error("Products Loading Error:", error);

      if (error.message?.toLowerCase().includes("authentication")) {
        router.push("/auth/login");
        return;
      }

      setMessage(error.message || "Unable to load products");
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // INITIAL CATEGORY LOAD
  // ==========================================

  useEffect(() => {
    loadCategories();
  }, []);

  // ==========================================
  // PRODUCT LOAD
  // ==========================================

  useEffect(() => {
    loadProducts();
  }, [search, category, status, stockStatus, page]);

  // ==========================================
  // FORM HANDLER
  // ==========================================

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==========================================
  // OPEN CREATE MODAL
  // ==========================================

  const openCreateModal = () => {
    setEditingProduct(null);

    setForm({
      ...EMPTY_FORM,
    });

    setShowProductModal(true);
  };

  // ==========================================
  // OPEN EDIT MODAL
  // ==========================================

  const openEditModal = (product) => {
    setEditingProduct(product);

    setForm({
      productName: product?.productName || "",

      category: product?.category?._id || product?.category || "",

      brand: product?.brand || "",

      sku: product?.sku || "",

      price:
        product?.price !== undefined && product?.price !== null
          ? product.price
          : "",

      originalPrice:
        product?.originalPrice !== undefined && product?.originalPrice !== null
          ? product.originalPrice
          : "",

      stock:
        product?.stock !== undefined && product?.stock !== null
          ? product.stock
          : "",

      availability: product?.availability || "In Stock",

      description: product?.description || "",

      status: product?.status !== false,
    });

    setShowProductModal(true);
  };

  // ==========================================
  // SAVE PRODUCT
  // ==========================================

  const handleSaveProduct = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);

      setMessage("");

      const productName = String(form.productName || "").trim();

      if (!productName) {
        throw new Error("Product name is required");
      }

      if (!form.category) {
        throw new Error("Category is required");
      }

      if (
        form.price === "" ||
        form.price === null ||
        form.price === undefined
      ) {
        throw new Error("Price is required");
      }

      const productPayload = {
        ...form,
        productName,
        price: Number(form.price),
        originalPrice:
          form.originalPrice === "" ? 0 : Number(form.originalPrice),
        stock: form.stock === "" ? 0 : Number(form.stock),
        status: Boolean(form.status),
      };

      if (editingProduct) {
        await updateProduct(editingProduct._id, productPayload);

        setMessage("Product updated successfully.");
      } else {
        await createProduct(productPayload);

        setMessage("Product created successfully.");
      }

      setShowProductModal(false);

      setForm({
        ...EMPTY_FORM,
      });

      setEditingProduct(null);

      await loadProducts();
    } catch (error) {
      console.error("Product Save Error:", error);

      setMessage(error?.message || "Unable to save product");
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // DELETE PRODUCT
  // ==========================================

  const handleDeleteProduct = async (product) => {
    if (!product?._id) {
      return;
    }

    const confirmed = window.confirm(`Delete "${product.productName}"?`);

    if (!confirmed) {
      return;
    }

    try {
      setMessage("");

      await deleteProduct(product._id);

      setMessage("Product deleted successfully.");

      if (products.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      } else {
        await loadProducts();
      }
    } catch (error) {
      console.error("Delete Product Error:", error);

      setMessage(error?.message || "Unable to delete product");
    }
  };

  // ==========================================
  // DUPLICATE PRODUCT
  // ==========================================

  const handleDuplicate = async (product) => {
    if (!product) {
      return;
    }

    try {
      setMessage("");

      const duplicate = {
        productName: `${product.productName || "Product"} Copy`,

        category: product?.category?._id || product?.category || "",

        brand: product?.brand || "",

        sku: "",

        price: product?.price !== undefined ? Number(product.price) : 0,

        originalPrice:
          product?.originalPrice !== undefined
            ? Number(product.originalPrice)
            : 0,

        stock: product?.stock !== undefined ? Number(product.stock) : 0,

        availability: product?.availability || "In Stock",

        description: product?.description || "",

        status: product?.status !== false,
      };

      if (!duplicate.category) {
        throw new Error("Product category is missing");
      }

      await createProduct(duplicate);

      setMessage("Product duplicated successfully.");

      await loadProducts();
    } catch (error) {
      console.error("Duplicate Product Error:", error);

      setMessage(error?.message || "Unable to duplicate product");
    }
  };

  // ==========================================
  // HELPERS
  // ==========================================

  const formatPrice = (value) => {
    return `₹${Number(value || 0).toLocaleString("en-IN")}`;
  };

  const formatViews = (value) => {
    return Number(value || 0).toLocaleString("en-IN");
  };

  const getCategoryName = (product) => {
    if (product?.category && typeof product.category === "object") {
      return (
        product.category.name || product.category.categoryName || "Category"
      );
    }

    if (typeof product?.category === "string") {
      const foundCategory = categories.find(
        (item) => item?._id === product.category,
      );

      return foundCategory?.name || foundCategory?.categoryName || "Category";
    }

    return "Category";
  };

  const getDiscount = (product) => {
    if (product?.discount) {
      return Number(product.discount);
    }

    const originalPrice = Number(product?.originalPrice || 0);

    const price = Number(product?.price || 0);

    if (originalPrice > 0 && originalPrice > price) {
      return Math.round(((originalPrice - price) / originalPrice) * 100);
    }

    return 0;
  };

  const getStockLabel = (product) => {
    const stock = Number(product?.stock || 0);

    if (product?.availability === "Out of Stock" || stock === 0) {
      return "Out of Stock";
    }

    if (product?.availability === "Limited Stock" || stock <= 10) {
      return "Low Stock";
    }

    return "In Stock";
  };

  const getStockClass = (product) => {
    const label = getStockLabel(product);

    if (label === "Out of Stock") {
      return "stock-out";
    }

    if (label === "Low Stock") {
      return "stock-low";
    }

    return "stock-in";
  };

  const getProductImage = (product) => {
    if (Array.isArray(product?.images) && product.images.length > 0) {
      return product.images[0];
    }

    return "";
  };

  const formatUpdatedDate = (date) => {
    if (!date) {
      return "—";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "—";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatUpdatedTime = (date) => {
    if (!date) {
      return "";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "";
    }

    return parsedDate.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ==========================================
  // CATEGORY OPTIONS
  // ==========================================

  const categoryOptions = useMemo(() => {
    return Array.isArray(categories)
      ? categories.filter((item) => item && item.status !== false)
      : [];
  }, [categories]);

  // ==========================================
  // FILTER PRODUCTS
  // ==========================================

  const filteredProducts = products.filter((product) => {
    // SEARCH
    const searchValue = search.trim().toLowerCase();

    const matchesSearch =
      !searchValue ||
      product.productName?.toLowerCase().includes(searchValue) ||
      product.brand?.toLowerCase().includes(searchValue) ||
      product.sku?.toLowerCase().includes(searchValue);

    // CATEGORY
    const productCategoryId =
      typeof product.category === "object"
        ? String(product.category?._id || "")
        : String(product.category || "");

    const selectedCategoryId = String(category || "");

    const matchesCategory =
      selectedCategoryId === "all" || productCategoryId === selectedCategoryId;

    // STATUS
    const matchesStatus =
      status === "all" ||
      (status === "active" && product.status === true) ||
      (status === "inactive" && product.status === false);

    // STOCK
    const matchesStock =
      stockStatus === "all" ||
      (stockStatus === "in-stock" && product.availability === "In Stock") ||
      (stockStatus === "limited" && product.availability === "Limited Stock") ||
      (stockStatus === "out-of-stock" &&
        product.availability === "Out of Stock");

    return matchesSearch && matchesCategory && matchesStatus && matchesStock;
  });

  // ==========================================
  // PAGINATE FILTERED PRODUCTS
  // ==========================================

  const filteredTotal = filteredProducts.length;

  const totalFilteredPages = Math.max(1, Math.ceil(filteredTotal / 7));

  const safePage = Math.min(page, totalFilteredPages);

  const paginatedProducts = filteredProducts.slice(
    (safePage - 1) * 7,
    safePage * 7,
  );

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <DashboardLayout>
      <main className="products-page">
        {/* ======================================
            PAGE HEADER
        ====================================== */}

        <section className="products-page-header">
          <div>
            <h1>Products</h1>

            <p>
              Manage your products, inventory and keep your catalog up to date.
            </p>
          </div>

          <div className="products-header-actions">
            <button
              type="button"
              className="manage-categories-button"
              onClick={loadCategories}
            >
              <FiFolder />

              {categoriesLoading ? "Loading..." : "Manage Categories"}
            </button>

            <button
              type="button"
              className="add-product-button"
              onClick={openCreateModal}
            >
              <FiPlus />
              Add New Product
            </button>
          </div>
        </section>

        {/* ======================================
            MESSAGE
        ====================================== */}

        {message && (
          <div className="products-message">
            <span>{message}</span>

            <button
              type="button"
              onClick={() => setMessage("")}
              aria-label="Close message"
            >
              <FiX />
            </button>
          </div>
        )}

        {/* ======================================
            STATISTICS
        ====================================== */}

        <section className="product-statistics">
          <div className="product-stat-card total">
            <div className="product-stat-icon">
              <FiPackage />
            </div>

            <div>
              <span>Total Products</span>

              <strong>{stats.totalProducts}</strong>

              <small>Across all categories</small>
            </div>
          </div>

          <div className="product-stat-card active">
            <div className="product-stat-icon">
              <FiCheckCircle />
            </div>

            <div>
              <span>Active Products</span>

              <strong>{stats.activeProducts}</strong>

              <small>Visible to customers</small>
            </div>
          </div>

          <div className="product-stat-card inactive">
            <div className="product-stat-icon">
              <FiPauseCircle />
            </div>

            <div>
              <span>Inactive Products</span>

              <strong>{stats.inactiveProducts}</strong>

              <small>Not visible to customers</small>
            </div>
          </div>

          <div className="product-stat-card views">
            <div className="product-stat-icon">
              <FiEye />
            </div>

            <div>
              <span>Total Views</span>

              <strong>{formatViews(stats.totalViews)}</strong>

              <small>This month</small>
            </div>
          </div>
        </section>

        {/* ======================================
            TABLE PANEL
        ====================================== */}

        <section className="products-table-panel">
          {/* FILTER BAR */}

          <div className="products-filter-bar">
            <div className="products-search">
              <FiSearch />

              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setPage(1);
                  setSearch(event.target.value);
                }}
                placeholder="Search products..."
              />
            </div>

            {/* CATEGORY FILTER */}

            <select
              value={category}
              onChange={(event) => {
                setPage(1);
                setCategory(event.target.value);
              }}
            >
              <option value="all">All Categories</option>

              {categoryOptions.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name || item.categoryName || "Category"}
                </option>
              ))}
            </select>

            {/* STATUS FILTER */}

            <select
              value={status}
              onChange={(event) => {
                setPage(1);
                setStatus(event.target.value);
              }}
            >
              <option value="all">All Status</option>

              <option value="active">Active</option>

              <option value="inactive">Inactive</option>
            </select>

            {/* STOCK FILTER */}

            <select
              value={stockStatus}
              onChange={(event) => {
                setPage(1);
                setStockStatus(event.target.value);
              }}
            >
              <option value="all">Stock Status</option>

              <option value="in-stock">In Stock</option>

              <option value="limited">Low Stock</option>

              <option value="out-of-stock">Out of Stock</option>
            </select>

            <button type="button" className="more-filters-button">
              <FiFilter />
              More Filters
            </button>

            <button
              type="button"
              className="export-button"
              onClick={() => {
                window.alert(
                  "Export will be connected after the product table is verified.",
                );
              }}
            >
              <FiDownload />
              Export
            </button>
          </div>

          {/* TABLE */}

          <div className="products-table-wrapper">
            {loading ? (
              <div className="products-loading">Loading products...</div>
            ) : products.length === 0 ? (
              <div className="products-empty">
                <FiPackage />

                <h3>No products found</h3>

                <p>Try changing your filters or add your first product.</p>

                <button type="button" onClick={openCreateModal}>
                  <FiPlus />
                  Add New Product
                </button>
              </div>
            ) : (
              <table className="products-table">
                <thead>
                  <tr>
                    <th>PRODUCT</th>
                    <th>CATEGORY</th>
                    <th>PRICE</th>
                    <th>STOCK</th>
                    <th>STATUS</th>
                    <th>VIEWS</th>
                    <th>UPDATED ON</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedProducts.map((product) => {
                    const image = getProductImage(product);

                    const discount = getDiscount(product);

                    const stockLabel = getStockLabel(product);

                    return (
                      <tr key={product._id}>
                        {/* PRODUCT */}

                        <td>
                          <div className="product-name-cell">
                            <div className="product-image">
                              {image ? (
                                <img
                                  src={image}
                                  alt={product.productName || "Product"}
                                />
                              ) : (
                                <FiPackage />
                              )}
                            </div>

                            <div>
                              <strong>{product.productName}</strong>

                              <span>SKU: {product.sku || "Not Added"}</span>
                            </div>
                          </div>
                        </td>

                        {/* CATEGORY */}

                        <td>
                          <span className="category-text">
                            {getCategoryName(product)}
                          </span>
                        </td>

                        {/* PRICE */}

                        <td>
                          <div className="price-cell">
                            <strong>{formatPrice(product.price)}</strong>

                            {Number(product.originalPrice) >
                              Number(product.price) && (
                              <span className="old-price">
                                {formatPrice(product.originalPrice)}
                              </span>
                            )}

                            {discount > 0 && (
                              <span className="discount-badge">
                                {discount}% OFF
                              </span>
                            )}
                          </div>
                        </td>

                        {/* STOCK */}

                        <td>
                          <div className="stock-cell">
                            <strong>{Number(product.stock || 0)}</strong>

                            <span className={getStockClass(product)}>
                              {stockLabel}
                            </span>
                          </div>
                        </td>

                        {/* STATUS */}

                        <td>
                          <span
                            className={`product-status ${
                              product.status
                                ? "status-active"
                                : "status-inactive"
                            }`}
                          >
                            {product.status ? "Active" : "Inactive"}
                          </span>
                        </td>

                        {/* VIEWS */}

                        <td>
                          <strong className="views-value">
                            {formatViews(product.views)}
                          </strong>
                        </td>

                        {/* UPDATED */}

                        <td>
                          <div className="updated-cell">
                            <span>{formatUpdatedDate(product.updatedAt)}</span>

                            <small>
                              {formatUpdatedTime(product.updatedAt)}
                            </small>
                          </div>
                        </td>

                        {/* ACTIONS */}

                        <td>
                          <div className="product-actions">
                            <button
                              type="button"
                              title="View"
                              onClick={() =>
                                router.push(`/products/${product._id}`)
                              }
                            >
                              <FiEye />
                            </button>

                            <button
                              type="button"
                              title="Edit"
                              onClick={() => openEditModal(product)}
                            >
                              <FiEdit2 />
                            </button>

                            <button
                              type="button"
                              title="Duplicate"
                              onClick={() => handleDuplicate(product)}
                            >
                              <FiCopy />
                            </button>

                            <button
                              type="button"
                              className="delete-action"
                              title="Delete"
                              onClick={() => handleDeleteProduct(product)}
                            >
                              <FiTrash2 />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* ======================================
              PAGINATION
          ====================================== */}

          {!loading && filteredTotal > 0 && (
            <div className="products-pagination">
              <span>
                Showing {(safePage - 1) * 7 + 1} to{" "}
                {Math.min(safePage * 7, filteredTotal)} of {filteredTotal}{" "}
                products
              </span>

              <div className="pagination-buttons">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((previous) => previous - 1)}
                >
                  <FiChevronLeft />
                </button>

                {Array.from(
                  {
                    length: Math.min(totalFilteredPages, 5),
                  },
                  (_, index) => index + 1,
                ).map((number) => (
                  <button
                    type="button"
                    key={number}
                    className={page === number ? "current" : ""}
                    onClick={() => setPage(number)}
                  >
                    {number}
                  </button>
                ))}

                {totalFilteredPages > 5 && (
                  <button type="button" disabled>
                    <FiMoreHorizontal />
                  </button>
                )}

                <button
                  type="button"
                  disabled={page >= totalFilteredPages}
                  onClick={() => setPage((previous) => previous + 1)}
                >
                  <FiChevronRight />
                </button>
              </div>
            </div>
          )}
        </section>

        {/* ======================================
            CREATE / EDIT MODAL
        ====================================== */}

        {showProductModal && (
          <div
            className="product-modal-overlay"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setShowProductModal(false);
              }
            }}
          >
            <div className="product-modal">
              {/* MODAL HEADER */}

              <div className="product-modal-header">
                <div>
                  <h2>{editingProduct ? "Edit Product" : "Add New Product"}</h2>

                  <p>Enter your product information.</p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  aria-label="Close modal"
                >
                  <FiX />
                </button>
              </div>

              {/* FORM */}

              <form onSubmit={handleSaveProduct}>
                <div className="product-form-grid">
                  {/* PRODUCT NAME */}

                  <label>
                    Product Name *
                    <input
                      name="productName"
                      value={form.productName}
                      onChange={handleFormChange}
                      placeholder="Product name"
                      required
                    />
                  </label>

                  {/* CATEGORY */}

                  <label>
                    Category *
                    <select
                      name="category"
                      value={form.category}
                      onChange={handleFormChange}
                      required
                    >
                      <option value="">
                        {categoriesLoading
                          ? "Loading categories..."
                          : "Select category"}
                      </option>

                      {categoryOptions.map((item) => (
                        <option key={item._id} value={item._id}>
                          {item.name || item.categoryName || "Category"}
                        </option>
                      ))}
                    </select>
                  </label>

                  {/* BRAND */}

                  <label>
                    Brand
                    <input
                      name="brand"
                      value={form.brand}
                      onChange={handleFormChange}
                      placeholder="Brand"
                    />
                  </label>

                  {/* SKU */}

                  <label>
                    SKU
                    <input
                      name="sku"
                      value={form.sku}
                      onChange={handleFormChange}
                      placeholder="SKU"
                    />
                  </label>

                  {/* PRICE */}

                  <label>
                    Price *
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      name="price"
                      value={form.price}
                      onChange={handleFormChange}
                      placeholder="499"
                      required
                    />
                  </label>

                  {/* ORIGINAL PRICE */}

                  <label>
                    Original Price
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      name="originalPrice"
                      value={form.originalPrice}
                      onChange={handleFormChange}
                      placeholder="699"
                    />
                  </label>

                  {/* STOCK */}

                  <label>
                    Stock
                    <input
                      type="number"
                      min="0"
                      name="stock"
                      value={form.stock}
                      onChange={handleFormChange}
                      placeholder="50"
                    />
                  </label>

                  {/* AVAILABILITY */}

                  <label>
                    Stock Status
                    <select
                      name="availability"
                      value={form.availability}
                      onChange={handleFormChange}
                    >
                      <option value="In Stock">In Stock</option>

                      <option value="Limited Stock">Limited Stock</option>

                      <option value="Out of Stock">Out of Stock</option>
                    </select>
                  </label>

                  {/* DESCRIPTION */}

                  <label className="full">
                    Description
                    <textarea
                      name="description"
                      value={form.description}
                      onChange={handleFormChange}
                      rows={4}
                      placeholder="Product description"
                    />
                  </label>

                  {/* STATUS */}

                  <label className="status-checkbox">
                    <input
                      type="checkbox"
                      checked={Boolean(form.status)}
                      onChange={(event) =>
                        setForm((previous) => ({
                          ...previous,
                          status: event.target.checked,
                        }))
                      }
                    />
                    Product is Active
                  </label>
                </div>

                {/* MODAL ACTIONS */}

                <div className="product-modal-actions">
                  <button
                    type="button"
                    onClick={() => {
                      setShowProductModal(false);

                      setEditingProduct(null);
                    }}
                  >
                    Cancel
                  </button>

                  <button type="submit" disabled={saving || categoriesLoading}>
                    {saving
                      ? "Saving..."
                      : editingProduct
                        ? "Update Product"
                        : "Create Product"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </DashboardLayout>
  );
}
