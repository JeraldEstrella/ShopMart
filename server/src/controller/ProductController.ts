import { Request, Response } from 'express';
import { APIResponse, APIError } from '../types/types';
import { cacheService } from '../services/cache.service';

import {
  getAllProducts,
  getProductById,
  getCategories,
} from '../services/Product.services';

interface ProductData {
  id: number;
  title: string;
  image: string[];
  price: number;
  discount?: number;
  rating?: number;
  sold?: number;
}

interface CategoryData {
  id: number;
  name: string;
}

// GET /products
export async function getallProduct(
  req: Request,
  res: Response<APIResponse<ProductData[]> | APIError>
) {
  try {
    const cache = await cacheService.get<ProductData[]>('all_products');

    if (cache) {
      return res.status(200).json({
        data: cache,
        message: 'Successfully returned all products from cache',
      });
    }

    const data = await getAllProducts();

    await cacheService.set('all_products', data);

    return res.status(200).json({
      data: data,
      message: 'Successfully returned product data',
    });
  } catch (error) {
    return res.status(500).json({
      message: (error as Error).message,
    });
  }
}

// GET /products/:productId
export async function getProduct(
  req: Request<{ productId: string }>,
  res: Response<APIResponse<ProductData> | APIError>
) {
  try {
    const { productId } = req.params;

    if (!productId) {
      throw new Error('ProductId is required');
    }

    const cache = await cacheService.get<ProductData>(`getProduct::${productId}`);

    if (cache) {
      return res.status(200).json({
        data: cache,
        message: 'Successfully returned product from cache',
      });
    }

    const data = await getProductById(productId);

    await cacheService.set(`getProduct::${productId}`, data);

    return res.status(200).json({
      data: data,
      message: 'Successfully returned product',
    });
  } catch (error) {
    return res.status(500).json({
      message: (error as Error).message,
    });
  }
}

// GET /categories
export async function getAllCategories(
  req: Request,
  res: Response<APIResponse<CategoryData[]> | APIError>
) {
  try {
    const cache = await cacheService.get<CategoryData[]>('all_categories');

    if (cache) {
      return res.status(200).json({
        data: cache,
        message: 'Successfully returned categories from cache',
      });
    }

    const data = await getCategories();

    if (data) {
      await cacheService.set('all_categories', data);
    }

    return res.status(200).json({
      data: data,
      message: 'Successfully returned categories',
    });
  } catch (error) {
    console.error('CATEGORY ERROR:', error);

    return res.status(500).json({
      message: error instanceof Error ? error.message : 'Internal server error',
    });
  }
}
