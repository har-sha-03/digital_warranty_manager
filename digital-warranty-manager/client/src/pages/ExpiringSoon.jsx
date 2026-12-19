import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { getProducts } from '../services/productService';
import { getErrorMessage } from '../services/api';
import { formatDate, formatRemaining } from '../utils/format';
import StatusBadge from '../components/StatusBadge';
import ProductThumb from '../components/ProductThumb';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';

export default function ExpiringSoon() {
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getProducts({ status: 'expiring', sort: 'warrantyExpiryDate', page, limit: 10 })
      .then(setResult)
      .catch((e) => setError(getErrorMessage(e)));
  }, [page]);

  if (error) return <Alert>{error}</Alert>;
  if (!result) return <Loader />;

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Expiring soon</h1>
          <p>Warranties that end within the next 30 days.</p>
        </div>
      </div>

      {result.products.length === 0 ? (
        <div className="card">
          <EmptyState icon={CheckCircle2} title="Nothing is expiring soon" message="None of your warranties end in the next 30 days." />
        </div>
      ) : (
        <div className="card table-card">
          <table className="table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Expiry date</th>
                <th>Remaining</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {result.products.map((p) => (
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
                  <td data-label="Expiry date">{formatDate(p.warrantyExpiryDate)}</td>
                  <td data-label="Remaining">{formatRemaining(p.daysRemaining, p.warrantyStatus)}</td>
                  <td data-label="Status"><StatusBadge status={p.warrantyStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination {...result.pagination} onChange={setPage} />
        </div>
      )}
    </>
  );
}
