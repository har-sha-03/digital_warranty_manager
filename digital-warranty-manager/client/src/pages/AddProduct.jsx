import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ProductForm from '../components/ProductForm';
import { createProduct } from '../services/productService';
import { getErrorMessage, getFieldErrors } from '../services/api';

export default function AddProduct() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    setError('');
    setFieldErrors({});
    try {
      const product = await createProduct(formData);
      navigate(`/products/${product._id}`);
    } catch (e) {
      setError(getErrorMessage(e));
      setFieldErrors(getFieldErrors(e));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Add product</h1>
          <p>Enter the purchase details. The expiry date is calculated for you.</p>
        </div>
      </div>
      <ProductForm
        submitting={submitting}
        serverError={error}
        serverFieldErrors={fieldErrors}
        onSubmit={handleSubmit}
        submitLabel="Save product"
      />
    </>
  );
}
