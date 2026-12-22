import { Router } from 'express';
import {
  getAllCategories,
  getallProduct,
  getProduct,
} from '../controller/ProductController';

const productRouter = Router();

productRouter.get('/', getallProduct);
productRouter.get('/categories', getAllCategories);
productRouter.get('/:id', getProduct);

export default productRouter;
