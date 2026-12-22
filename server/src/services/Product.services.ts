import { pool } from '../config/pg';

export async function getAllProducts() {
  const client = await pool.connect();

  try {
    const result = await client.query(`
      SELECT *
      FROM products
    `);

    if (result.rows.length === 0) {
      throw new Error('No products found');
    }

    return result.rows;
  } catch (error) {
    throw error;
  } finally {
    client.release();
  }
}

export async function getProductById(id: string) {
  const client = await pool.connect();

  try {
    if (!id) {
      throw new Error('ID is needed');
    }

    const result = await client.query(
      `
      SELECT
        p.id,
        p.store_id,
        p.category_id,
        p.name,
        p.description,
        p.sku,
        p.price,
        p.status,
        p.sold,
        p.rating,
        p.stock,
        p.discount,
        COALESCE(
          JSON_AGG(
            JSON_BUILD_OBJECT(
              'id', pi.id,
              'image_url', pi.image_url,
              'isPrimary', pi.is_primary
            )
            ORDER BY pi.is_primary DESC, pi.id
          ) FILTER (WHERE pi.id IS NOT NULL),
          '[]'
        ) AS images
      FROM products AS p
      LEFT JOIN product_images AS pi
        ON pi.product_id = p.id
      WHERE p.id = $1
      GROUP BY p.id
      `,
      [id]
    );

    if (result.rows.length === 0) {
      throw new Error('Cannot find product');
    }

    return result.rows[0];
  } catch (error) {
    throw error;
  } finally {
    client.release();
  }
}

// Get products by category
export async function getProductCategories(categoryId: string) {
  const client = await pool.connect();

  try {
    if (!categoryId) {
      throw new Error('No category ID provided');
    }

    const result = await client.query(
      `
      SELECT *
      FROM products
      WHERE category_id = $1
      ORDER BY created_at DESC
      `,
      [categoryId]
    );

    if (result.rows.length === 0) {
      throw new Error('Cannot get products with this category');
    }

    return result.rows;
  } catch (error) {
    throw error;
  } finally {
    client.release();
  }
}

// Get all categories
export async function getCategories() {
  const client = await pool.connect();
  console.log('get categories service is hit');
  try {
    const result = await client.query(`
      SELECT *
      FROM categories
      ORDER BY name ASC
    `);

    if (result.rows.length === 0) {
      throw new Error('No categories found');
    }

    return result.rows;
  } catch (error) {
    throw error;
  } finally {
    client.release();
  }
}
