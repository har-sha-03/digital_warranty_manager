import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ProductForm from '../components/ProductForm';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import { getProduct, updateProduct } from '../services/productService';
import { getErrorMessage, getFieldErrors } from '../services/api';

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    getProduct(id).then(setProduct).catch((e) => setLoadError(getErrorMessage(e)));
  }, [id]);

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    setError('');
    setFieldErrors({});
    try {
      await updateProduct(id, formData);
      navigate(`/products/${id}`);
    } catch (e) {
      setError(getErrorMessage(e));
      setFieldErrors(getFieldErrors(e));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loadError) return <Alert>{loadError}</Alert>;
  if (!product) return <Loader />;

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Edit product</h1>
          <p>Changing the purchase date or duration recalculates the expiry date.</p>
        </div>
      </div>
      <ProductForm
        product={product}
        submitting={submitting}
        serverError={error}
        serverFieldErrors={fieldErrors}
        onSubmit={handleSubmit}
        submitLabel="Save changes"
      />
    </>
  );
}
