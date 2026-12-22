import type { Product } from '../types/product.types';

class StoreService {
  async addProduct(productData: FormData) {
    const response = await fetch(
      'http://localhost:8080/api/products/add-product',
      {
        method: 'POST',
        credentials: 'include',
        body: productData,
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Cannot add this product');
    }

    return response.json();
  }

  async getStoreProducts(storeId: string): Promise<Product[]> {
    if (!storeId) {
      throw new Error('Store ID is missing');
    }

    const response = await fetch(
      `http://localhost:8080/api/store/get/${storeId}`,
      {
        method: 'GET',
        credentials: 'include',
      }
    );

    if (!response.ok) {
      const errorData = await response.json();

      throw new Error(errorData.message || 'Cannot get the store products');
    }

    const data = await response.json();

    return data;
  }

  async updateProduct(productData: Product) {
    if (!productData) {
      throw new Error('Product input is required');
    }

    const { id } = productData;
    const productId = Number(id);

    const response = await fetch(
      `http://localhost:8080/api/store/product/update/${productId}`,
      {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();

      throw new Error(errorData.message || 'Cannot update the product');
    }

    const data = await response.json();

    return data;
  }
}

export default new StoreService();
