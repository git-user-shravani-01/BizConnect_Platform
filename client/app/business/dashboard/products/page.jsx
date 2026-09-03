"use client";

import { useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  Pencil,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  Package,
  Power,
} from "lucide-react";

import AdminShell from "@/components/AdminShell";

import {
  getAdminProducts,
  getAdminProductById,
  updateAdminProduct,
  toggleAdminProductStatus,
  deleteAdminProduct,
} from "@/services/adminProductService";

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [page, setPage] = useState(1);
  const [limit] = useState(10);

  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });

  const [error, setError] = useState("");

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [viewOpen, setViewOpen] = useState(false);

  const [editProduct, setEditProduct] = useState(null);
  const [editOpen, setEditOpen] = useState(false);

  const [editForm, setEditForm] = useState({
    productName: "",
    price: "",
    description: "",
  });

  const [searchInput, setSearchInput] = useState("");

  const getBusinessName = (product) => {
    if (!product?.business) return "—";

    if (typeof product.business === "string") {
      return product.business;
    }

    return (
      product.business.businessName ||
      product.business.name ||
      product.business.email ||
      "—"
    );
  };

  const getCategoryName = (product) => {
    if (!product?.category) return "—";

    if (typeof product.category === "string") {
      return product.category;
    }

    return (
      product.category.categoryName ||
      product.category.name ||
      product.category.title ||
      "—"
    );
  };

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminProducts({
        search,
        status,
        page,
        limit,
      });

      setProducts(response?.data || []);

      setPagination(
        response?.pagination || {
          total: 0,
          page: 1,
          limit,
          totalPages: 1,
        },
      );
    } catch (err) {
      console.error("Products loading error:", err);
      setError(err.message || "Failed to load products.");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [search, status, page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleStatusChange = (e) => {
    setStatus(e.target.value);
    setPage(1);
  };

  const handleRefresh = () => {
    loadProducts();
  };

  const handleView = async (id) => {
    try {
      setActionLoading(true);

      const response = await getAdminProductById(id);

      setSelectedProduct(response?.data || null);
      setViewOpen(true);
    } catch (err) {
      alert(err.message || "Failed to load product.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditOpen = (product) => {
    setEditProduct(product);

    setEditForm({
      productName: product?.productName || "",
      price:
        product?.price !== undefined && product?.price !== null
          ? product.price
          : "",
      description: product?.description || "",
    });

    setEditOpen(true);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;

    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();

    if (!editProduct?._id) return;

    try {
      setActionLoading(true);

      const payload = {
        productName: editForm.productName,
        price: editForm.price === "" ? undefined : Number(editForm.price),
        description: editForm.description,
      };

      await updateAdminProduct(editProduct._id, payload);

      setEditOpen(false);
      setEditProduct(null);

      await loadProducts();

      alert("Product updated successfully.");
    } catch (err) {
      alert(err.message || "Failed to update product.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleStatus = async (product) => {
    if (!product?._id) return;

    const newStatus = !Boolean(product.status);

    const confirmed = window.confirm(
      `Are you sure you want to ${
        newStatus ? "activate" : "deactivate"
      } this product?`,
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);

      await toggleAdminProductStatus(product._id, newStatus);

      await loadProducts();
    } catch (err) {
      alert(err.message || "Failed to update product status.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (product) => {
    if (!product?._id) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${
        product.productName || "this product"
      }"?`,
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);

      await deleteAdminProduct(product._id);

      await loadProducts();

      alert("Product deleted successfully.");
    } catch (err) {
      alert(err.message || "Failed to delete product.");
    } finally {
      setActionLoading(false);
    }
  };

  const closeView = () => {
    setViewOpen(false);
    setSelectedProduct(null);
  };

  const closeEdit = () => {
    setEditOpen(false);
    setEditProduct(null);
  };

  return (
    <AdminShell>
      <div className="products-page">
        <div className="page-header">
          <div>
            <div className="title-row">
              <Package size={28} />
              <h1>Products</h1>
            </div>

            <p className="subtitle">
              Manage products listed by businesses on BizConnect.
            </p>
          </div>

          <button
            className="refresh-btn"
            onClick={handleRefresh}
            disabled={loading || actionLoading}
          >
            <RefreshCw size={17} className={loading ? "spin" : ""} />
            Refresh
          </button>
        </div>

        <div className="filters-card">
          <form onSubmit={handleSearch} className="search-form">
            <div className="search-box">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search products..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>

            <button type="submit" className="search-btn">
              Search
            </button>
          </form>

          <div className="filter-group">
            <label>Status</label>

            <select value={status} onChange={handleStatusChange}>
              <option value="all">All</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {error && <div className="error-box">{error}</div>}

        <div className="stats-row">
          <div className="stat-card">
            <span>Total Products</span>
            <strong>{pagination.total || 0}</strong>
          </div>

          <div className="stat-card">
            <span>Current Page</span>
            <strong>{pagination.page || page}</strong>
          </div>

          <div className="stat-card">
            <span>Total Pages</span>
            <strong>{pagination.totalPages || 1}</strong>
          </div>
        </div>

        <div className="table-card">
          <div className="table-header">
            <h2>Product List</h2>

            <span>{pagination.total || 0} products</span>
          </div>

          {loading ? (
            <div className="loading-state">Loading products...</div>
          ) : products.length === 0 ? (
            <div className="empty-state">
              <Package size={42} />
              <h3>No products found</h3>
              <p>There are no products matching your current filters.</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Business</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {products.map((product) => (
                    <tr key={product._id}>
                      <td>
                        <div className="product-name">
                          {product.productName || "Unnamed Product"}
                        </div>
                      </td>

                      <td>{getBusinessName(product)}</td>

                      <td>{getCategoryName(product)}</td>

                      <td>
                        {product.price !== undefined && product.price !== null
                          ? `₹${product.price}`
                          : "—"}
                      </td>

                      <td>
                        <span
                          className={
                            product.status ? "status active" : "status inactive"
                          }
                        >
                          {product.status ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td>
                        {product.createdAt
                          ? new Date(product.createdAt).toLocaleDateString()
                          : "—"}
                      </td>

                      <td>
                        <div className="actions">
                          <button
                            title="View"
                            onClick={() => handleView(product._id)}
                            disabled={actionLoading}
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            title="Edit"
                            onClick={() => handleEditOpen(product)}
                            disabled={actionLoading}
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            title={product.status ? "Deactivate" : "Activate"}
                            onClick={() => handleToggleStatus(product)}
                            disabled={actionLoading}
                          >
                            <Power size={17} />
                          </button>

                          <button
                            title="Delete"
                            className="danger"
                            onClick={() => handleDelete(product)}
                            disabled={actionLoading}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && products.length > 0 && (
            <div className="pagination">
              <button
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                disabled={page <= 1 || actionLoading}
              >
                <ChevronLeft size={18} />
                Previous
              </button>

              <span>
                Page {pagination.page || page} of {pagination.totalPages || 1}
              </span>

              <button
                onClick={() =>
                  setPage((prev) =>
                    Math.min(prev + 1, pagination.totalPages || 1),
                  )
                }
                disabled={page >= (pagination.totalPages || 1) || actionLoading}
              >
                Next
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>

        {viewOpen && selectedProduct && (
          <div className="modal-overlay" onMouseDown={closeView}>
            <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Product Details</h2>

                <button onClick={closeView}>
                  <X size={20} />
                </button>
              </div>

              <div className="details-grid">
                <div>
                  <label>Product Name</label>
                  <p>{selectedProduct.productName || "—"}</p>
                </div>

                <div>
                  <label>Status</label>
                  <p>{selectedProduct.status ? "Active" : "Inactive"}</p>
                </div>

                <div>
                  <label>Business</label>
                  <p>{getBusinessName(selectedProduct)}</p>
                </div>

                <div>
                  <label>Category</label>
                  <p>{getCategoryName(selectedProduct)}</p>
                </div>

                <div>
                  <label>Price</label>
                  <p>
                    {selectedProduct.price !== undefined &&
                    selectedProduct.price !== null
                      ? `₹${selectedProduct.price}`
                      : "—"}
                  </p>
                </div>

                <div>
                  <label>Created</label>
                  <p>
                    {selectedProduct.createdAt
                      ? new Date(selectedProduct.createdAt).toLocaleString()
                      : "—"}
                  </p>
                </div>

                <div className="full-width">
                  <label>Description</label>
                  <p>
                    {selectedProduct.description || "No description available."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {editOpen && editProduct && (
          <div className="modal-overlay" onMouseDown={closeEdit}>
            <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Edit Product</h2>

                <button onClick={closeEdit}>
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleEditSubmit}>
                <div className="form-group">
                  <label>Product Name</label>

                  <input
                    type="text"
                    name="productName"
                    value={editForm.productName}
                    onChange={handleEditChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Price</label>

                  <input
                    type="number"
                    name="price"
                    value={editForm.price}
                    onChange={handleEditChange}
                    min="0"
                    step="0.01"
                  />
                </div>

                <div className="form-group">
                  <label>Description</label>

                  <textarea
                    name="description"
                    value={editForm.description}
                    onChange={handleEditChange}
                    rows="5"
                  />
                </div>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={closeEdit}
                    disabled={actionLoading}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="save-btn"
                    disabled={actionLoading}
                  >
                    {actionLoading ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .products-page {
          padding: 28px;
          min-height: 100vh;
          background: #f8fafc;
        }

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 20px;
          margin-bottom: 24px;
        }

        .title-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .title-row h1 {
          margin: 0;
          font-size: 28px;
          font-weight: 700;
          color: #111827;
        }

        .subtitle {
          margin: 8px 0 0;
          color: #6b7280;
          font-size: 14px;
        }

        .refresh-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          background: white;
          cursor: pointer;
          font-weight: 600;
        }

        .refresh-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .spin {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from {
            transform: rotate(0deg);
          }

          to {
            transform: rotate(360deg);
          }
        }

        .filters-card {
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          padding: 18px;
          display: flex;
          align-items: flex-end;
          gap: 18px;
          margin-bottom: 20px;
        }

        .search-form {
          flex: 1;
          display: flex;
          gap: 10px;
        }

        .search-box {
          flex: 1;
          height: 42px;
          display: flex;
          align-items: center;
          gap: 9px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          padding: 0 12px;
        }

        .search-box input {
          width: 100%;
          border: 0;
          outline: none;
          font-size: 14px;
        }

        .search-btn {
          height: 42px;
          padding: 0 20px;
          border: 0;
          border-radius: 8px;
          background: #2563eb;
          color: white;
          font-weight: 600;
          cursor: pointer;
        }

        .filter-group {
          min-width: 160px;
        }

        .filter-group label {
          display: block;
          margin-bottom: 6px;
          font-size: 13px;
          font-weight: 600;
          color: #374151;
        }

        .filter-group select {
          width: 100%;
          height: 42px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          padding: 0 10px;
          background: white;
          outline: none;
        }

        .error-box {
          background: #fef2f2;
          color: #b91c1c;
          border: 1px solid #fecaca;
          border-radius: 8px;
          padding: 12px 15px;
          margin-bottom: 18px;
        }

        .stats-row {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
          margin-bottom: 20px;
        }

        .stat-card {
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          padding: 18px;
        }

        .stat-card span {
          display: block;
          color: #6b7280;
          font-size: 13px;
          margin-bottom: 8px;
        }

        .stat-card strong {
          font-size: 25px;
          color: #111827;
        }

        .table-card {
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          overflow: hidden;
        }

        .table-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 18px 20px;
          border-bottom: 1px solid #e5e7eb;
        }

        .table-header h2 {
          margin: 0;
          font-size: 18px;
          color: #111827;
        }

        .table-header span {
          color: #6b7280;
          font-size: 13px;
        }

        .table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        table {
          width: 100%;
          border-collapse: collapse;
        }

        th {
          text-align: left;
          padding: 13px 16px;
          background: #f9fafb;
          color: #6b7280;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          white-space: nowrap;
        }

        td {
          padding: 15px 16px;
          border-top: 1px solid #f1f5f9;
          color: #374151;
          font-size: 14px;
          vertical-align: middle;
        }

        .product-name {
          font-weight: 600;
          color: #111827;
        }

        .status {
          display: inline-flex;
          padding: 5px 9px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 600;
        }

        .status.active {
          background: #dcfce7;
          color: #166534;
        }

        .status.inactive {
          background: #fee2e2;
          color: #991b1b;
        }

        .actions {
          display: flex;
          gap: 6px;
        }

        .actions button {
          width: 34px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #e5e7eb;
          border-radius: 7px;
          background: white;
          cursor: pointer;
        }

        .actions button:hover {
          background: #f3f4f6;
        }

        .actions button.danger {
          color: #dc2626;
        }

        .actions button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .loading-state,
        .empty-state {
          padding: 60px 20px;
          text-align: center;
          color: #6b7280;
        }

        .empty-state h3 {
          margin: 12px 0 6px;
          color: #111827;
        }

        .empty-state p {
          margin: 0;
          font-size: 14px;
        }

        .pagination {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 20px;
          padding: 18px;
          border-top: 1px solid #e5e7eb;
        }

        .pagination button {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 13px;
          border: 1px solid #d1d5db;
          border-radius: 7px;
          background: white;
          cursor: pointer;
        }

        .pagination button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .pagination span {
          font-size: 14px;
          color: #4b5563;
        }

        .modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: rgba(0, 0, 0, 0.45);
        }

        .modal {
          width: min(650px, 100%);
          max-height: 90vh;
          overflow-y: auto;
          background: white;
          border-radius: 14px;
          padding: 22px;
          box-shadow: 0 25px 50px rgba(0, 0, 0, 0.2);
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .modal-header h2 {
          margin: 0;
          font-size: 20px;
          color: #111827;
        }

        .modal-header button {
          width: 34px;
          height: 34px;
          border: 0;
          border-radius: 7px;
          background: #f3f4f6;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .details-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 18px;
        }

        .details-grid > div {
          padding: 12px;
          background: #f9fafb;
          border-radius: 8px;
        }

        .details-grid .full-width {
          grid-column: 1 / -1;
        }

        .details-grid label {
          display: block;
          font-size: 12px;
          color: #6b7280;
          margin-bottom: 5px;
          font-weight: 600;
        }

        .details-grid p {
          margin: 0;
          color: #111827;
          font-size: 14px;
          line-height: 1.5;
        }

        .form-group {
          margin-bottom: 17px;
        }

        .form-group label {
          display: block;
          margin-bottom: 7px;
          font-size: 13px;
          font-weight: 600;
          color: #374151;
        }

        .form-group input,
        .form-group textarea {
          width: 100%;
          box-sizing: border-box;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          padding: 10px 12px;
          outline: none;
          font-size: 14px;
          font-family: inherit;
        }

        .form-group textarea {
          resize: vertical;
        }

        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 22px;
        }

        .cancel-btn,
        .save-btn {
          padding: 10px 18px;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
        }

        .cancel-btn {
          background: white;
          border: 1px solid #d1d5db;
        }

        .save-btn {
          background: #2563eb;
          border: 1px solid #2563eb;
          color: white;
        }

        .cancel-btn:disabled,
        .save-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @media (max-width: 900px) {
          .filters-card {
            flex-direction: column;
            align-items: stretch;
          }

          .stats-row {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 640px) {
          .products-page {
            padding: 16px;
          }

          .page-header {
            flex-direction: column;
          }

          .search-form {
            flex-direction: column;
          }

          .details-grid {
            grid-template-columns: 1fr;
          }

          .details-grid .full-width {
            grid-column: auto;
          }
        }
      `}</style>
    </AdminShell>
  );
}
