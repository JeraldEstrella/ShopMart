// Product returned to the frontend / API response
export interface Product {
  id: number;
  title: string;
  image: string[];
  price: number;
  discount?: number;
  rating?: number;
  sold?: number;
}

// Product variant data
export interface Variant {
  color: string;
  size: string;
  price: number;
  stock: number;
}

// POST /products
// Request data used by the service/controller when creating a product
// Usually built from req.body + req.files
export interface CreateProductData {
  storeid: string;
  categoryid: number;
  description: string;
  sku: string;
  name: string;
  price: number;
  discount?: number;
  stock: number;
  status: string;
  images: Express.Multer.File[];
  variants: Variant[];
}

// POST /products response
// Product returned by the backend after successfully creating it
export interface NewProduct {
  id: string;
  storeId: string;
  categoryId: number;
  name: string;
  description: string;
  sku: string;
  price: number;
  status: string;
  stock: number;
  discount: number | null;
  images: string[];
  variants: Variant[];
}

// PATCH /products/:id
// Request data used when updating an existing product
// Contains the product ID plus the updated fields
export interface UpdateProductData {
  id: string;
  storeid: string;
  categoryid: number;
  description: string;
  sku: string;
  name: string;
  price: number;
  discount?: number;
  stock: number;
  status: string;
  images: string[];
  variants: Variant[];
}

// PATCH /products/:id
// Request data coming specifically from the update form
// Used before combining it with the product ID/store information
export interface UpdateFormProductData {
  categoryid: number;
  description: string;
  sku: string;
  name: string;
  price?: number;
  discount?: number;
  stock: number;
  status: string;
  images?: Express.Multer.File[];
  variants: Variant[];
}

// GET /products/:id response
// Existing image records returned from the database
export interface ExistingProductImage {
  id: number;
  image_url: string;
  is_primary: boolean;
}
