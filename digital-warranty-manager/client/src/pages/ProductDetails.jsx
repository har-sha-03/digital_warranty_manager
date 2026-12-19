import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, FileText, ExternalLink } from 'lucide-react';
import { getProduct, deleteProduct } from '../services/productService';
import { getErrorMessage } from '../services/api';
import { formatCurrency, formatDate, formatRemaining, isImageUrl } from '../utils/format';
import StatusBadge from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import ProductThumb from '../components/ProductThumb';

const Item = ({ label, children }) => (
  <div className="detail">
    <dt>{label}</dt>
    <dd>{children || '-'}</dd>
  </div>
);

function DocumentCard({ title, url }) {
  return (
    <div className="doc">
      <h3>{title}</h3>
      {url ? (
        <>
          {isImageUrl(url) && (
            <a href={url} target="_blank" rel="noreferrer">
              <img src={url} alt={title} className="doc__preview" />
            </a>
          )}
          <a href={url} target="_blank" rel="noreferrer" className="btn btn--secondary btn--sm">
            {isImageUrl(url) ? <ExternalLink size={16} /> : <FileText size={16} />} Open file
          </a>
        </>
      ) : (
        <p className="muted">Not uploaded</p>
      )}
    </div>
  );
}

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    getProduct(id).then(setProduct).catch((e) => setError(getErrorMessage(e)));
  }, [id]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteProduct(id);
      navigate('/products', { replace: true });
    } catch (e) {
      setError(getErrorMessage(e));
      setConfirming(false);
      setDeleting(false);
    }
  };

  if (error && !product)
    return (
      <>
        <Alert>{error}</Alert>
        <Link to="/products" className="btn btn--secondary"><ArrowLeft size={16} /> Back to products</Link>
      </>
    );
  if (!product) return <Loader />;

  return (
    <>
      <Link to="/products" className="back-link"><ArrowLeft size={16} /> Back to products</Link>
      <div className="page-header">
        <div className="page-header__title">
          <ProductThumb product={product} size={56} />
          <div>
            <h1>{product.productName}</h1>
            <p>{product.brand} &middot; {product.category}</p>
          </div>
        </div>
        <div className="page-header__actions">
          <Link to={`/products/${product._id}/edit`} className="btn btn--secondary"><Pencil size={16} /> Edit</Link>
          <button className="btn btn--danger-outline" onClick={() => setConfirming(true)}><Trash2 size={16} /> Delete</button>
        </div>
      </div>

      <Alert>{error}</Alert>

      <section className={`card status-banner status-banner--${product.warrantyStatus}`}>
        <div>
          <span className="status-banner__label">Warranty status</span>
          <StatusBadge status={product.warrantyStatus} />
        </div>
        <div>
          <span className="status-banner__label">Remaining</span>
          <strong>{formatRemaining(product.daysRemaining, product.warrantyStatus)}</strong>
        </div>
        <div>
          <span className="status-banner__label">Expires on</span>
          <strong>{formatDate(product.warrantyExpiryDate)}</strong>
        </div>
      </section>

      <div className="details-grid">
        <section className="card">
          <h2>Product and warranty</h2>
          <dl className="details">
            <Item label="Product name">{product.productName}</Item>
            <Item label="Brand">{product.brand}</Item>
            <Item label="Category">{product.category}</Item>
            <Item label="Serial number">{product.serialNumber}</Item>
            <Item label="Purchase date">{formatDate(product.purchaseDate)}</Item>
            <Item label="Warranty duration">{product.warrantyMonths} months</Item>
            <Item label="Warranty start date">{formatDate(product.warrantyStartDate)}</Item>
            <Item label="Warranty expiry date">{formatDate(product.warrantyExpiryDate)}</Item>
            <Item label="Price">{formatCurrency(product.price)}</Item>
            <Item label="Store">{product.storeName}</Item>
          </dl>
          {product.notes && (
            <div className="notes">
              <h3>Notes</h3>
              <p>{product.notes}</p>
            </div>
          )}
        </section>

        <section className="card">
          <h2>Documents</h2>
          <DocumentCard title="Invoice" url={product.billUrl} />
          <DocumentCard title="Warranty document" url={product.warrantyDocumentUrl} />
        </section>
      </div>

      <ConfirmDialog
        open={confirming}
        title="Delete this product?"
        message={`"${product.productName}" and its warranty details will be permanently removed.`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirming(false)}
      />
    </>
  );
}
