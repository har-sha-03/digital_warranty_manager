import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Pencil, Trash2, Search, PlusCircle, Package } from 'lucide-react';
import { getProducts, deleteProduct } from '../services/productService';
import { getErrorMessage } from '../services/api';
import { CATEGORIES, STATUS_LABELS, SORT_OPTIONS } from '../utils/constants';
import { formatDate } from '../utils/format';
import StatusBadge from '../components/StatusBadge';
import ProductThumb from '../components/ProductThumb';
import Pagination from '../components/Pagination';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';
import Alert from '../components/Alert';

const LIMIT = 10;

export default function Products() {
  const [filters, setFilters] = useState({ search: '', category: '', status: '', sort: 'newest' });
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Wait until the user stops typing before calling the API.
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(filters.search);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [filters.search]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setResult(
        await getProducts({
          search: debouncedSearch,
          category: filters.category,
          status: filters.status,
          sort: filters.sort,
          page,
          limit: LIMIT,
        })
      );
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, filters.category, filters.status, filters.sort, page]);

  useEffect(() => {
    load();
  }, [load]);

  const setFilter = (name) => (e) => {
    setFilters((f) => ({ ...f, [name]: e.target.value }));
    if (name !== 'search') setPage(1);
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteProduct(toDelete._id);
      setToDelete(null);
      // If that was the last item on the page, go back one page.
      if (result.products.length === 1 && page > 1) setPage(page - 1);
      else await load();
    } catch (e) {
      setError(getErrorMessage(e));
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const hasFilters = filters.search || filters.category || filters.status;

  return (
    <>
      <div className="page-header">
        <div>
          <h1>My Products</h1>
          <p>All the products you are tracking.</p>
        </div>
        <Link to="/products/new" className="btn btn--primary">
          <PlusCircle size={18} /> Add product
        </Link>
      </div>

      <div className="card toolbar">
        <div className="toolbar__search">
          <Search size={18} />
          <input type="search" placeholder="Search by name or brand" value={filters.search} onChange={setFilter('search')} aria-label="Search products" />
        </div>
        <select value={filters.category} onChange={setFilter('category')} aria-label="Filter by category">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={filters.status} onChange={setFilter('status')} aria-label="Filter by status">
          <option value="">All statuses</option>
          {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select value={filters.sort} onChange={setFilter('sort')} aria-label="Sort products">
          {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      <Alert>{error}</Alert>

      {loading && !result ? (
        <Loader />
      ) : result?.products.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Package}
            title={hasFilters ? 'No products match your filters' : 'No products yet'}
            message={hasFilters ? 'Try a different search or clear the filters.' : 'Add a product to start tracking its warranty.'}
            action={
              hasFilters ? (
                <button className="btn btn--secondary" onClick={() => setFilters({ search: '', category: '', status: '', sort: 'newest' })}>
                  Clear filters
                </button>
              ) : (
                <Link to="/products/new" className="btn btn--primary">Add product</Link>
              )
            }
          />
        </div>
      ) : (
        <div className={`card table-card${loading ? ' is-loading' : ''}`}>
          <table className="table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Purchased</th>
                <th>Expires</th>
                <th>Status</th>
                <th className="table__actions-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {result?.products.map((p) => (
                <tr key={p._id}>
                  <td data-label="Product">
                    <div className="product-cell">
                      <ProductThumb product={p} />
                      <div>
                        <Link to={`/products/${p._id}`} className="product-cell__name">{p.productName}</Link>
                        <span className="muted">{p.brand}</span>
                      </div>
                    </div>
                  </td>
                  <td data-label="Category">{p.category}</td>
                  <td data-label="Purchased">{formatDate(p.purchaseDate)}</td>
                  <td data-label="Expires">{formatDate(p.warrantyExpiryDate)}</td>
                  <td data-label="Status"><StatusBadge status={p.warrantyStatus} /></td>
                  <td data-label="Actions">
                    <div className="row-actions">
                      <Link to={`/products/${p._id}`} className="icon-btn" aria-label={`View ${p.productName}`} title="View details"><Eye size={18} /></Link>
                      <Link to={`/products/${p._id}/edit`} className="icon-btn" aria-label={`Edit ${p.productName}`} title="Edit"><Pencil size={18} /></Link>
                      <button className="icon-btn icon-btn--danger" onClick={() => setToDelete(p)} aria-label={`Delete ${p.productName}`} title="Delete"><Trash2 size={18} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination {...result.pagination} onChange={setPage} />
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this product?"
        message={toDelete ? `"${toDelete.productName}" and its warranty details will be permanently removed.` : ''}
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
