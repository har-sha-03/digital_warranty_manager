import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, FileText, Upload } from 'lucide-react';
import FormField from './FormField';
import Alert from './Alert';
import { CATEGORIES } from '../utils/constants';
import { formatDate, previewExpiry, todayInputValue } from '../utils/format';

const MAX_FILE = 5 * 1024 * 1024;
const ACCEPT = '.pdf,.jpg,.jpeg,.png,.webp';
const ALLOWED = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];

const toValues = (p) => ({
  productName: p?.productName ?? '',
  brand: p?.brand ?? '',
  category: p?.category ?? '',
  purchaseDate: p?.purchaseDate ? p.purchaseDate.slice(0, 10) : '',
  warrantyMonths: p?.warrantyMonths ?? '',
  price: p?.price ?? '',
  storeName: p?.storeName ?? '',
  serialNumber: p?.serialNumber ?? '',
  notes: p?.notes ?? '',
});

export default function ProductForm({ product, submitting, serverError, serverFieldErrors = {}, onSubmit, submitLabel }) {
  const [values, setValues] = useState(() => toValues(product));
  const [files, setFiles] = useState({ bill: null, warrantyDocument: null });
  const [errors, setErrors] = useState({});

  const allErrors = { ...serverFieldErrors, ...errors };
  const expiry = useMemo(
    () => previewExpiry(values.purchaseDate, values.warrantyMonths),
    [values.purchaseDate, values.warrantyMonths]
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const handleFile = (e) => {
    const { name, files: picked } = e.target;
    const file = picked[0] || null;
    let message;
    if (file && !ALLOWED.includes(file.type)) message = 'Only PDF, JPG, PNG or WEBP files are allowed';
    else if (file && file.size > MAX_FILE) message = 'File is too large (maximum 5 MB)';
    setErrors((er) => ({ ...er, [name]: message }));
    setFiles((f) => ({ ...f, [name]: message ? null : file }));
    if (message) e.target.value = '';
  };

  const validate = () => {
    const e = {};
    if (values.productName.trim().length < 2) e.productName = 'Product name must be at least 2 characters';
    if (!values.brand.trim()) e.brand = 'Brand is required';
    if (!values.category) e.category = 'Choose a category';
    if (!values.purchaseDate) e.purchaseDate = 'Purchase date is required';
    else if (values.purchaseDate > todayInputValue()) e.purchaseDate = 'Purchase date cannot be in the future';
    const months = Number(values.warrantyMonths);
    if (!Number.isInteger(months) || months < 1 || months > 120)
      e.warrantyMonths = 'Enter a whole number between 1 and 120';
    if (values.price !== '' && (Number.isNaN(Number(values.price)) || Number(values.price) < 0))
      e.price = 'Price must be zero or more';
    if (values.notes.length > 1000) e.notes = 'Notes can be up to 1000 characters';
    return e;
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    const data = new FormData();
    Object.entries(values).forEach(([k, v]) => data.append(k, typeof v === 'string' ? v.trim() : v));
    if (files.bill) data.append('bill', files.bill);
    if (files.warrantyDocument) data.append('warrantyDocument', files.warrantyDocument);
    onSubmit(data);
  };

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      <Alert>{serverError}</Alert>

      <h2 className="form__section">Product information</h2>
      <div className="form__grid">
        <FormField label="Product name" name="productName" value={values.productName} onChange={handleChange} error={allErrors.productName} required maxLength={100} />
        <FormField label="Brand" name="brand" value={values.brand} onChange={handleChange} error={allErrors.brand} required maxLength={60} />
        <FormField as="select" label="Category" name="category" value={values.category} onChange={handleChange} error={allErrors.category} required>
          <option value="">Select a category</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </FormField>
        <FormField label="Serial number" name="serialNumber" value={values.serialNumber} onChange={handleChange} error={allErrors.serialNumber} maxLength={100} />
      </div>

      <h2 className="form__section">Purchase and warranty</h2>
      <div className="form__grid">
        <FormField type="date" label="Purchase date" name="purchaseDate" max={todayInputValue()} value={values.purchaseDate} onChange={handleChange} error={allErrors.purchaseDate} required />
        <FormField type="number" label="Warranty duration (months)" name="warrantyMonths" min="1" max="120" step="1" value={values.warrantyMonths} onChange={handleChange} error={allErrors.warrantyMonths} required />
        <FormField type="number" label="Price (INR)" name="price" min="0" step="0.01" value={values.price} onChange={handleChange} error={allErrors.price} />
        <FormField label="Store name" name="storeName" value={values.storeName} onChange={handleChange} error={allErrors.storeName} maxLength={100} />
      </div>

      <div className="expiry-preview">
        <CalendarClock size={18} />
        {expiry ? (
          <span>
            Warranty expires on <strong>{formatDate(expiry)}</strong>
            <small> (calculated automatically)</small>
          </span>
        ) : (
          <span>Enter a purchase date and duration to see the expiry date.</span>
        )}
      </div>

      <h2 className="form__section">Documents</h2>
      <div className="form__grid">
        {[
          { name: 'bill', label: 'Invoice / bill', current: product?.billUrl },
          { name: 'warrantyDocument', label: 'Warranty document', current: product?.warrantyDocumentUrl },
        ].map(({ name, label, current }) => (
          <div className="field" key={name}>
            <label htmlFor={`field-${name}`} className="field__label">{label}</label>
            <label className={`file-drop${allErrors[name] ? ' is-invalid' : ''}`} htmlFor={`field-${name}`}>
              <Upload size={18} />
              <span>{files[name] ? files[name].name : 'Choose a PDF or image (max 5 MB)'}</span>
            </label>
            <input id={`field-${name}`} name={name} type="file" accept={ACCEPT} onChange={handleFile} className="sr-only" />
            {current && !files[name] && (
              <p className="field__hint">
                <FileText size={14} /> A file is already uploaded.{' '}
                <a href={current} target="_blank" rel="noreferrer">View</a>. Choose a new file to replace it.
              </p>
            )}
            {allErrors[name] && <p className="field__error">{allErrors[name]}</p>}
          </div>
        ))}
      </div>

      <FormField as="textarea" label="Additional notes" name="notes" rows={4} value={values.notes} onChange={handleChange} error={allErrors.notes} maxLength={1000} />

      <div className="form__actions">
        <Link to={product ? `/products/${product._id}` : '/products'} className="btn btn--secondary">Cancel</Link>
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
