import { Router } from 'express';
import {
  createProduct,
  getProducts,
  getProduct,
  updateProduct,
  deleteProduct,
  getCategories,
} from '../controllers/productController.js';
import { protect } from '../middleware/auth.js';
import { productUploads } from '../middleware/upload.js';

const router = Router();
router.use(protect);

router.get('/categories', getCategories); // must be before '/:id'
router.route('/').get(getProducts).post(productUploads, createProduct);
router.route('/:id').get(getProduct).put(productUploads, updateProduct).delete(deleteProduct);

export default router;
