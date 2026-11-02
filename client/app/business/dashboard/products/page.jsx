"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Eye,
  Pencil,
  Copy,
  Trash2,
  FolderOpen,
  Plus,
  Download,
  SlidersHorizontal,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Package,
  CheckCircle2,
  PauseCircle,
  EyeIcon,
  RefreshCw,
} from "lucide-react";

import DashboardLayout from "@/components/BusinessDashboard/Layout/DashboardLayout";
import {
  getBusinessProducts,
  createBusinessProduct,
  updateBusinessProduct,
  deleteBusinessProduct,
} from "@/services/businessProductService";
import { getCategories } from "@/services/categoryService";
import { API_ORIGIN } from "@/services/apiConfig";

import "./ProductsPage.css";

export default function BusinessProductsPage() {
  const [products, setProducts] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [showProductModal, setShowProductModal] = useState(false);
  const [productModalMode, setProductModalMode] = useState("create");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const emptyProductForm = { productName: "", category: "", description: "", brand: "", sku: "", price: "", originalPrice: "", stock: 0, availability: "In Stock", status: true };
  const [productForm, setProductForm] = useState(emptyProductForm);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");

  const [page, setPage] = useState(1);
  const itemsPerPage = 7;

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getBusinessProducts();

      let data = [];

      if (Array.isArray(response)) {
        data = response;
      } else if (Array.isArray(response?.data)) {
        data = response.data;
      } else if (Array.isArray(response?.products)) {
        data = response.products;
      } else if (Array.isArray(response?.data?.products)) {
        data = response.data.products;
      }

      setProducts(data);
    } catch (err) {
      console.error("Business products loading error:", err);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load products.",
      );

      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
    getCategories().then((result) => {
      const rows = Array.isArray(result?.data) ? result.data : Array.isArray(result) ? result : [];
      setCategoryOptions(rows);
    }).catch((err) => console.warn("Category list unavailable:", err.message));
  }, []);

  const getCategoryName = (product) => {
    if (!product?.category) return "Uncategorized";

    if (typeof product.category === "string") {
      return product.category;
    }

    return (
      product.category.categoryName ||
      product.category.name ||
      product.category.title ||
      "Uncategorized"
    );
  };

  const getProductImage = (product) => {
    const value =
      (Array.isArray(product?.images) ? product.images[0] : null) ||
      product?.image ||
      product?.imageUrl ||
      product?.thumbnail ||
      "";

    if (!value) return "/images/products/car-tyre.jpg";

    const imagePath = String(value).trim();

    // Already a complete URL
    if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
      return imagePath;
    }

    // Images stored in client/public
    if (imagePath.startsWith("/images/")) {
      return imagePath;
    }

    // Server upload paths
    if (imagePath.startsWith("/uploads/")) {
      return `${API_ORIGIN}${imagePath}`;
    }

    if (imagePath.startsWith("/updates/")) {
      return `${API_ORIGIN}${imagePath}`;
    }

    return `/images/products/${imagePath.replace(/^\/+/, "")}`;
  };
  
  const getProductName = (product) => {
    return product?.productName || product?.name || "Unnamed Product";
  };

  const getPrice = (product) => {
    const price = Number(product?.price || 0);

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getOriginalPrice = (product) => {
    const original = Number(product?.originalPrice || 0);

    if (!original || original <= Number(product?.price || 0)) {
      return null;
    }

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(original);
  };

  const getDiscount = (product) => {
    const price = Number(product?.price || 0);
    const original = Number(product?.originalPrice || 0);

    if (!original || original <= price || price <= 0) {
      return Number(product?.discount || 0);
    }

    return Math.round(((original - price) / original) * 100);
  };

  const getStatus = (product) => {
    if (product?.status === false) {
      return "Inactive";
    }

    return "Active";
  };

  const getStockStatus = (product) => {
    const stock = Number(product?.stock || 0);

    if (stock <= 0) return "Out of Stock";
    if (stock <= 10) return "Low Stock";

    return "In Stock";
  };

  const formatUpdatedDate = (product) => {
    const value = product?.updatedAt || product?.createdAt;

    if (!value) {
      return {
        date: "—",
        time: "",
      };
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return {
        date: "—",
        time: "",
      };
    }

    return {
      date: date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      time: date.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  };

  const categories = useMemo(() => {
    const values = products.map((product) => getCategoryName(product));

    return [...new Set(values)].sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return products.filter((product) => {
      const name = getProductName(product).toLowerCase();
      const sku = String(product?.sku || "").toLowerCase();
      const category = getCategoryName(product).toLowerCase();

      const matchesSearch =
        !query ||
        name.includes(query) ||
        sku.includes(query) ||
        category.includes(query);

      const matchesCategory =
        categoryFilter === "all" || getCategoryName(product) === categoryFilter;

      const matchesStatus =
        statusFilter === "all" ||
        getStatus(product).toLowerCase() === statusFilter.toLowerCase();

      const stockStatus = getStockStatus(product);

      const matchesStock =
        stockFilter === "all" ||
        stockStatus.toLowerCase() === stockFilter.toLowerCase();

      return matchesSearch && matchesCategory && matchesStatus && matchesStock;
    });
  }, [products, search, categoryFilter, statusFilter, stockFilter]);

  const totalProducts = products.length;

  const activeProducts = products.filter(
    (product) => product?.status !== false,
  ).length;

  const inactiveProducts = products.filter(
    (product) => product?.status === false,
  ).length;

  const totalViews = products.reduce(
    (total, product) => total + Number(product?.views || 0),
    0,
  );

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / itemsPerPage),
  );

  const currentPage = Math.min(page, totalPages);

  const visibleProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  useEffect(() => {
    setPage(1);
  }, [search, categoryFilter, statusFilter, stockFilter]);

  const handleExport = () => {
    if (!filteredProducts.length) return;

    const headers = [
      "Product",
      "SKU",
      "Category",
      "Price",
      "Stock",
      "Status",
      "Views",
    ];

    const rows = filteredProducts.map((product) => [
      getProductName(product),
      product?.sku || "",
      getCategoryName(product),
      product?.price || 0,
      product?.stock || 0,
      getStatus(product),
      product?.views || 0,
    ]);

    const csv = [
      headers.join(","),
      ...rows.map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","),
      ),
    ].join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "bizconnect-products.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const openProductModal = (product = null, mode = "create") => {
    setSelectedProduct(product);
    setProductModalMode(mode);
    setProductForm(product ? {
      productName: product.productName || "",
      category: product.category?._id || product.category || "",
      description: product.description || "",
      brand: product.brand || "",
      sku: product.sku || "",
      price: product.price ?? "",
      originalPrice: product.originalPrice ?? "",
      stock: product.stock ?? 0,
      availability: product.availability || "In Stock",
      status: product.status !== false,
    } : emptyProductForm);
    setShowProductModal(true);
  };

  const handleAddProduct = () => openProductModal();

  const handleProductSubmit = async (event) => {
    event.preventDefault();
    if (productModalMode === "view") return;
    if (!productForm.productName.trim() || !productForm.category || productForm.price === "") {
      alert("Product name, category and price are required.");
      return;
    }
    const payload = {
      ...productForm,
      productName: productForm.productName.trim(),
      price: Number(productForm.price),
      originalPrice: Number(productForm.originalPrice || 0),
      stock: Number(productForm.stock || 0),
      status: Boolean(productForm.status),
    };
    try {
      setSavingProduct(true);
      if (productModalMode === "edit" && selectedProduct?._id) {
        await updateBusinessProduct(selectedProduct._id, payload);
      } else {
        await createBusinessProduct(payload);
      }
      setShowProductModal(false);
      setSelectedProduct(null);
      await loadProducts();
    } catch (err) {
      alert(err.message || "Unable to save product");
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Delete "${getProductName(product)}"? This cannot be undone.`)) return;
    try {
      await deleteBusinessProduct(product._id);
      await loadProducts();
    } catch (err) {
      alert(err.message || "Unable to delete product");
    }
  };

  const handleToggleProduct = async (product) => {
    try {
      await updateBusinessProduct(product._id, { status: product.status === false });
      await loadProducts();
    } catch (err) {
      alert(err.message || "Unable to update product status");
    }
  };

  const handleManageCategories = () => {
    window.location.href = "/business/dashboard/products/categories";
  };

  return (
    <DashboardLayout>
      <div className="business-products-page">
        {/* =========================================
            PAGE HEADER
        ========================================== */}

        <div className="products-page-header">
          <div>
            <h1>Products</h1>
            <p>
              Manage your products, inventory and keep your catalog up to date.
            </p>
          </div>

          <div className="products-header-actions">
            <button
              type="button"
              className="manage-categories-btn"
              onClick={handleManageCategories}
            >
              <FolderOpen size={19} />
              Manage Categories
            </button>

            <button
              type="button"
              className="add-product-btn"
              onClick={handleAddProduct}
            >
              <Plus size={20} />
              Add New Product
            </button>
          </div>
        </div>

        {/* =========================================
            STAT CARDS
        ========================================== */}

        <div className="product-stat-grid">
          <div className="product-stat-card total-card">
            <div className="stat-icon total-icon">
              <Package size={28} />
            </div>

            <div className="stat-content">
              <span className="stat-label">Total Products</span>
              <strong>{totalProducts}</strong>
              <small>Across all categories</small>
            </div>
          </div>

          <div className="product-stat-card active-card">
            <div className="stat-icon active-icon">
              <CheckCircle2 size={29} />
            </div>

            <div className="stat-content">
              <span className="stat-label">Active Products</span>
              <strong>{activeProducts}</strong>
              <small>Visible to customers</small>
            </div>
          </div>

          <div className="product-stat-card inactive-card">
            <div className="stat-icon inactive-icon">
              <PauseCircle size={29} />
            </div>

            <div className="stat-content">
              <span className="stat-label">Inactive Products</span>
              <strong>{inactiveProducts}</strong>
              <small>Not visible to customers</small>
            </div>
          </div>

          <div className="product-stat-card views-card">
            <div className="stat-icon views-icon">
              <EyeIcon size={29} />
            </div>

            <div className="stat-content">
              <span className="stat-label">Total Views</span>
              <strong>{totalViews.toLocaleString("en-IN")}</strong>
              <small>This month</small>
            </div>
          </div>
        </div>

        {/* =========================================
            PRODUCT PANEL
        ========================================== */}

        <div className="products-panel">
          {/* FILTER TOOLBAR */}

          <div className="products-toolbar">
            <div className="products-search-box">
              <Search size={20} />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
              />
            </div>

            <div className="products-select">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">All Categories</option>

                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              <ChevronDown size={17} />
            </div>

            <div className="products-select">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>

              <ChevronDown size={17} />
            </div>

            <div className="products-select">
              <select
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value)}
              >
                <option value="all">Stock Status</option>
                <option value="in stock">In Stock</option>
                <option value="low stock">Low Stock</option>
                <option value="out of stock">Out of Stock</option>
              </select>

              <ChevronDown size={17} />
            </div>

            <button type="button" className="more-filters-btn">
              <SlidersHorizontal size={17} />
              More Filters
            </button>

            <button type="button" className="export-btn" onClick={handleExport}>
              <Download size={17} />
              Export
            </button>
          </div>

          {/* =========================================
              TABLE
          ========================================== */}

          {loading ? (
            <div className="products-loading">
              <RefreshCw size={28} className="products-spinner" />
              <p>Loading products...</p>
            </div>
          ) : error ? (
            <div className="products-error-state">
              <Package size={40} />
              <h3>Unable to load products</h3>
              <p>{error}</p>

              <button type="button" onClick={loadProducts}>
                <RefreshCw size={17} />
                Try Again
              </button>
            </div>
          ) : (
            <>
              <div className="products-table-wrapper">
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
                    {visibleProducts.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="empty-products">
                          <Package size={42} />
                          <strong>No products found</strong>
                          <span>Try changing your search or filters.</span>
                        </td>
                      </tr>
                    ) : (
                      visibleProducts.map((product) => {
                        const image = getProductImage(product);
                        const name = getProductName(product);
                        const category = getCategoryName(product);
                        const price = getPrice(product);
                        const originalPrice = getOriginalPrice(product);
                        const discount = getDiscount(product);
                        const stock = Number(product?.stock || 0);
                        const stockStatus = getStockStatus(product);
                        const status = getStatus(product);
                        const updated = formatUpdatedDate(product);

                        return (
                          <tr key={product?._id || product?.id}>
                            {/* PRODUCT */}

                            <td>
                              <div className="product-info-cell">
                                <div className="product-thumbnail">
                                  {image ? (
                                    <img src={image} alt={name} />
                                  ) : (
                                    <Package size={26} />
                                  )}
                                </div>

                                <div className="product-name-block">
                                  <strong>{name}</strong>

                                  <span>SKU: {product?.sku || "—"}</span>
                                </div>
                              </div>
                            </td>

                            {/* CATEGORY */}

                            <td>
                              <span className="category-text">{category}</span>
                            </td>

                            {/* PRICE */}

                            <td>
                              <div className="price-cell">
                                <div>
                                  <strong>{price}</strong>

                                  {originalPrice && <del>{originalPrice}</del>}
                                </div>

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
                                <strong>{stock}</strong>

                                <span
                                  className={`stock-status ${stockStatus
                                    .toLowerCase()
                                    .replaceAll(" ", "-")}`}
                                >
                                  {stockStatus}
                                </span>
                              </div>
                            </td>

                            {/* STATUS */}

                            <td>
                              <span
                                className={`product-status ${
                                  status === "Active"
                                    ? "status-active"
                                    : "status-inactive"
                                }`}
                              >
                                {status}
                              </span>
                            </td>

                            {/* VIEWS */}

                            <td>
                              <span className="views-number">
                                {Number(product?.views || 0).toLocaleString(
                                  "en-IN",
                                )}
                              </span>
                            </td>

                            {/* UPDATED */}

                            <td>
                              <div className="updated-cell">
                                <span>{updated.date}</span>

                                <small>{updated.time}</small>
                              </div>
                            </td>

                            {/* ACTIONS */}

                            <td>
                              <div className="product-actions">
                                <button
                                  type="button"
                                  title="View Product"
                                  className="action-btn"
                                  onClick={() => openProductModal(product, "view")}
                                >
                                  <Eye size={18} />
                                </button>

                                <button
                                  type="button"
                                  title="Edit Product"
                                  className="action-btn"
                                  onClick={() => openProductModal(product, "edit")}
                                >
                                  <Pencil size={18} />
                                </button>

                                <button
                                  type="button"
                                  title="Duplicate Product"
                                  className="action-btn"
                                  onClick={() => openProductModal({ ...product, _id: undefined, productName: `${getProductName(product)} Copy` }, "create")}
                                >
                                  <Copy size={18} />
                                </button>

                                <button
                                  type="button"
                                  title="Delete Product"
                                  className="action-btn delete-action"
                                  onClick={() => handleDeleteProduct(product)}
                                >
                                  <Trash2 size={18} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* =========================================
                  PAGINATION
              ========================================== */}

              <div className="products-pagination">
                <div className="pagination-summary">
                  Showing{" "}
                  {filteredProducts.length === 0
                    ? 0
                    : (currentPage - 1) * itemsPerPage + 1}{" "}
                  to{" "}
                  {Math.min(
                    currentPage * itemsPerPage,
                    filteredProducts.length,
                  )}{" "}
                  of {filteredProducts.length} products
                </div>

                <div className="pagination-controls">
                  <button
                    type="button"
                    className="pagination-arrow"
                    disabled={currentPage === 1}
                    onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  >
                    <ChevronLeft size={18} />
                  </button>

                  {Array.from(
                    {
                      length: Math.min(totalPages, 5),
                    },
                    (_, index) => index + 1,
                  ).map((number) => (
                    <button
                      type="button"
                      key={number}
                      className={`pagination-number ${
                        currentPage === number ? "active" : ""
                      }`}
                      onClick={() => setPage(number)}
                    >
                      {number}
                    </button>
                  ))}

                  {totalPages > 5 && (
                    <>
                      <span className="pagination-dots">...</span>

                      <button
                        type="button"
                        className="pagination-number"
                        onClick={() => setPage(totalPages)}
                      >
                        {totalPages}
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    className="pagination-arrow"
                    disabled={currentPage === totalPages}
                    onClick={() =>
                      setPage((prev) => Math.min(totalPages, prev + 1))
                    }
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {showProductModal && (
        <div className="product-modal-overlay" onClick={() => setShowProductModal(false)}>
          <div className="product-modal" onClick={(event) => event.stopPropagation()}>
            <div className="product-modal-header">
              <div>
                <h2>{productModalMode === "view" ? "View Product" : productModalMode === "edit" ? "Edit Product" : "Add New Product"}</h2>
                <p>{productModalMode === "view" ? "Product details" : "Manage your product information"}</p>
              </div>
              <button type="button" onClick={() => setShowProductModal(false)} aria-label="Close">×</button>
            </div>
            <form className="product-form" onSubmit={handleProductSubmit}>
              <div className="product-form-group"><label>Product Name *</label><input required value={productForm.productName} readOnly={productModalMode === "view"} onChange={(e) => setProductForm((v) => ({ ...v, productName: e.target.value }))} /></div>
              <div className="product-form-group"><label>Category *</label><select required disabled={productModalMode === "view"} value={productForm.category} onChange={(e) => setProductForm((v) => ({ ...v, category: e.target.value }))}><option value="">Select category</option>{categoryOptions.map((c) => <option key={c._id} value={c._id}>{c.name || c.categoryName || c.title}</option>)}</select></div>
              <div className="product-form-row">
                <div className="product-form-group"><label>Price (₹) *</label><input type="number" min="0" required readOnly={productModalMode === "view"} value={productForm.price} onChange={(e) => setProductForm((v) => ({ ...v, price: e.target.value }))} /></div>
                <div className="product-form-group"><label>Original Price (₹)</label><input type="number" min="0" readOnly={productModalMode === "view"} value={productForm.originalPrice} onChange={(e) => setProductForm((v) => ({ ...v, originalPrice: e.target.value }))} /></div>
              </div>
              <div className="product-form-row">
                <div className="product-form-group"><label>Brand</label><input readOnly={productModalMode === "view"} value={productForm.brand} onChange={(e) => setProductForm((v) => ({ ...v, brand: e.target.value }))} /></div>
                <div className="product-form-group"><label>SKU</label><input readOnly={productModalMode === "view"} value={productForm.sku} onChange={(e) => setProductForm((v) => ({ ...v, sku: e.target.value }))} /></div>
              </div>
              <div className="product-form-row">
                <div className="product-form-group"><label>Stock</label><input type="number" min="0" readOnly={productModalMode === "view"} value={productForm.stock} onChange={(e) => setProductForm((v) => ({ ...v, stock: e.target.value }))} /></div>
                <div className="product-form-group"><label>Availability</label><select disabled={productModalMode === "view"} value={productForm.availability} onChange={(e) => setProductForm((v) => ({ ...v, availability: e.target.value }))}><option>In Stock</option><option>Limited Stock</option><option>Out of Stock</option></select></div>
              </div>
              <div className="product-form-group"><label>Description</label><textarea rows={4} readOnly={productModalMode === "view"} value={productForm.description} onChange={(e) => setProductForm((v) => ({ ...v, description: e.target.value }))} /></div>
              <div className="product-form-status"><label>Active</label><input type="checkbox" disabled={productModalMode === "view"} checked={Boolean(productForm.status)} onChange={(e) => setProductForm((v) => ({ ...v, status: e.target.checked }))} /></div>
              <div className="product-modal-actions">
                <button type="button" className="product-cancel-btn" onClick={() => setShowProductModal(false)}>Close</button>
                {productModalMode !== "view" && <button type="submit" className="product-primary-btn" disabled={savingProduct}>{savingProduct ? "Saving..." : productModalMode === "edit" ? "Save Changes" : "Create Product"}</button>}
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
