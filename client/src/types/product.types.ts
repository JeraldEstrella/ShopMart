export interface Product {
  storeId: string;
  id: string;
  title: string;
  image: string[];
  price: number;
  discount?: number;
  rating?: number;
  sold?: number;
}

export type Variant = {
  color: string;
  size: string;
  price: number | '';
};

export type CreateProductData = {
  categoryId: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  discount: number;
  status: 'active' | 'low-stock' | 'unlisted';
  variants?: Variant[];
  images: File[];
};

export interface Categories {
  id: string;
  name: string;
}
