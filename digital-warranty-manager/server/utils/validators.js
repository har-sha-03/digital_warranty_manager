import { AppError } from './AppError.js';
import { CATEGORIES } from './constants.js';
import { startOfUtcDay } from './warranty.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const str = (v) => (typeof v === 'string' ? v.trim() : '');

const fail = (errors) => {
  if (Object.keys(errors).length) throw new AppError('Please fix the highlighted fields', 400, errors);
};

const checkPassword = (password, errors, field = 'password') => {
  if (password.length < 8) errors[field] = 'Password must be at least 8 characters';
  else if (!/[A-Za-z]/.test(password) || !/\d/.test(password))
    errors[field] = 'Password must contain a letter and a number';
};

export const validateRegister = (body) => {
  const errors = {};
  const name = str(body.name);
  const email = str(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  if (name.length < 2 || name.length > 60) errors.name = 'Name must be 2 to 60 characters';
  if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email address';
  checkPassword(password, errors);
  if (body.confirmPassword !== undefined && body.confirmPassword !== password)
    errors.confirmPassword = 'Passwords do not match';
  fail(errors);
  return { name, email, password };
};

export const validateLogin = (body) => {
  const email = str(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  const errors = {};
  if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email address';
  if (!password) errors.password = 'Password is required';
  fail(errors);
  return { email, password };
};

export const validateProfile = (body) => {
  const errors = {};
  const name = str(body.name);
  const email = str(body.email).toLowerCase();
  if (name.length < 2 || name.length > 60) errors.name = 'Name must be 2 to 60 characters';
  if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email address';
  fail(errors);
  return { name, email };
};

export const validatePasswordChange = (body) => {
  const errors = {};
  const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
  const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
  if (!currentPassword) errors.currentPassword = 'Current password is required';
  checkPassword(newPassword, errors, 'newPassword');
  if (!errors.newPassword && newPassword === currentPassword)
    errors.newPassword = 'New password must be different from the current one';
  if (body.confirmPassword !== undefined && body.confirmPassword !== newPassword)
    errors.confirmPassword = 'Passwords do not match';
  fail(errors);
  return { currentPassword, newPassword };
};

// Parses "YYYY-MM-DD" into a UTC-midnight Date, or returns null if it is not a real date.
const parseDateOnly = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? null : date;
};

// Only these fields can be set by the client.
// Warranty start/expiry/status are never accepted from the request body.
export const validateProductInput = (body) => {
  const errors = {};
  const productName = str(body.productName);
  const brand = str(body.brand);
  const category = str(body.category);
  const storeName = str(body.storeName);
  const serialNumber = str(body.serialNumber);
  const notes = str(body.notes);

  if (productName.length < 2 || productName.length > 100)
    errors.productName = 'Product name must be 2 to 100 characters';
  if (!brand || brand.length > 60) errors.brand = 'Brand is required (max 60 characters)';
  if (!CATEGORIES.includes(category)) errors.category = 'Choose a valid category';

  const purchaseDate = parseDateOnly(str(body.purchaseDate));
  if (!purchaseDate) errors.purchaseDate = 'Enter a valid purchase date';
  else if (purchaseDate > startOfUtcDay(new Date(Date.now() + 24 * 60 * 60 * 1000)))
    errors.purchaseDate = 'Purchase date cannot be in the future';

  const warrantyMonths = Number(body.warrantyMonths);
  if (!Number.isInteger(warrantyMonths) || warrantyMonths < 1 || warrantyMonths > 120)
    errors.warrantyMonths = 'Warranty must be a whole number between 1 and 120 months';

  let price = 0;
  if (body.price !== undefined && str(String(body.price)) !== '') {
    price = Number(body.price);
    if (!Number.isFinite(price) || price < 0) errors.price = 'Price must be zero or more';
  }

  if (storeName.length > 100) errors.storeName = 'Store name is too long';
  if (serialNumber.length > 100) errors.serialNumber = 'Serial number is too long';
  if (notes.length > 1000) errors.notes = 'Notes can be up to 1000 characters';

  fail(errors);
  return {
    productName,
    brand,
    category,
    purchaseDate,
    warrantyMonths,
    price,
    storeName,
    serialNumber,
    notes,
  };
};
