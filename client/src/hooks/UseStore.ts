import { useMutation, useQuery } from '@tanstack/react-query';
import { queryClient } from '../main';
import storeService from '../services/StoreService';
import ProductService from '../services/ProductService';
import type { Product } from '../types/product.types';

export function useStoreProducts(storeId: string) {
  return useQuery({
    queryKey: ['store-products', storeId],
    queryFn: () => storeService.getStoreProducts(storeId),
    enabled: !!storeId,
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  });
}

export function useAddProduct() {
  return useMutation({
    mutationFn: (productData: FormData) => storeService.addProduct(productData),

    onSuccess: (newProduct: Product) => {
      queryClient.setQueryData<Product[]>(
        ['store-products', newProduct.storeId],
        (oldProducts) => {
          if (!oldProducts) return [newProduct];

          return [...oldProducts, newProduct];
        }
      );
    },
  });
}

export function useUpdateProduct() {
  return useMutation({
    mutationFn: (productData: Product) =>
      storeService.updateProduct(productData),

    onSuccess: (updatedProduct) => {
      queryClient.setQueryData(
        ['store-products', updatedProduct.store_id],
        (oldProducts: Product[]) => {
          if (!oldProducts) return [updatedProduct];

          return oldProducts.map((product) =>
            product.id === updatedProduct.id ? updatedProduct : product
          );
        }
      );
    },
  });
}

export function getProductCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => ProductService.getCategories(),
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  });
}
