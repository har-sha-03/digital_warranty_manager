import Product from '../models/Product.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { CATEGORIES, SORT_OPTIONS } from '../utils/constants.js';
import { validateProductInput } from '../utils/validators.js';
import { storeFile, removeStoredFile } from '../utils/fileStorage.js';
import { getStatusRanges } from '../utils/warranty.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Uploads whichever files were sent and returns the matching URL fields.
const saveUploads = async (req) => {
  const urls = {};
  const bill = req.files?.bill?.[0];
  const doc = req.files?.warrantyDocument?.[0];
  if (bill) urls.billUrl = await storeFile(bill, req.user._id, req);
  if (doc) urls.warrantyDocumentUrl = await storeFile(doc, req.user._id, req);
  return urls;
};

export const createProduct = asyncHandler(async (req, res) => {
  const data = validateProductInput(req.body);
  const urls = await saveUploads(req);
  const product = await Product.create({ ...data, ...urls, userId: req.user._id });
  res.status(201).json({ product });
});

export const getProducts = asyncHandler(async (req, res) => {
  const { search, category, status, sort } = req.query;
  const filter = { userId: req.user._id };

  if (typeof search === 'string' && search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ productName: rx }, { brand: rx }];
  }
  if (typeof category === 'string' && CATEGORIES.includes(category)) filter.category = category;
  if (['active', 'expiring', 'expired'].includes(status))
    Object.assign(filter, getStatusRanges()[status]);

  const sortBy = SORT_OPTIONS[sort] || SORT_OPTIONS.newest;
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort(sortBy)
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  res.json({
    products,
    pagination: { page, limit, total, pages: Math.max(Math.ceil(total / limit), 1) },
  });
});

// Every lookup includes userId, so one user can never read or change another user's product.
const findOwned = async (req) => {
  const product = await Product.findOne({ _id: req.params.id, userId: req.user._id });
  if (!product) throw new AppError('Product not found', 404);
  return product;
};

export const getProduct = asyncHandler(async (req, res) => {
  res.json({ product: await findOwned(req) });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await findOwned(req);
  const data = validateProductInput(req.body);
  const urls = await saveUploads(req);

  if (urls.billUrl) await removeStoredFile(product.billUrl);
  if (urls.warrantyDocumentUrl) await removeStoredFile(product.warrantyDocumentUrl);

  product.set({ ...data, ...urls });
  await product.save(); // pre-validate hook recalculates the expiry date
  res.json({ product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await findOwned(req);
  await product.deleteOne();
  await removeStoredFile(product.billUrl);
  await removeStoredFile(product.warrantyDocumentUrl);
  res.json({ message: 'Product deleted' });
});

export const getCategories = (req, res) => res.json({ categories: CATEGORIES });
