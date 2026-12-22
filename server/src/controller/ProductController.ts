import { Request, Response } from 'express';
import { APIResponse, APIError } from '../types/types';
import { redisClient } from '../config/caching';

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
    const cache = await redisClient.get('all_products');

    if (cache) {
      return res.status(200).json({
        data: JSON.parse(cache),
        message: 'Successfully returned all products from cache',
      });
    }

    const data = await getAllProducts();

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

    const cache = await redisClient.get(`getProduct::${productId}`);

    if (cache) {
      return res.status(200).json({
        data: JSON.parse(cache),
        message: 'Successfully returned product from cache',
      });
    }

    const data = await getProductById(productId);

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
    console.log('get categories hit');
    const cache = await redisClient.get('all_categories');

    if (cache) {
      return res.status(200).json({
        data: JSON.parse(cache),
        message: 'Successfully returned categories from cache',
      });
    }

    const data = await getCategories();

    if (data) {
      await redisClient.set('all_categories', JSON.stringify(data));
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
