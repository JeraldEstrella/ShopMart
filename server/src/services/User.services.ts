import { pool } from '../config/pg';

export async function createNewUser(id: string, email: string) {
  if (!id?.trim() || !email?.trim()) {
    throw new Error('Required fields are missing');
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const newUser = await client.query(
      `
      INSERT INTO users (id, email)
      VALUES ($1, $2)
      RETURNING *
      `,
      [id, email]
    );

    await client.query('COMMIT');

    return newUser.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');

    console.error('createNewUser error:', error);

    throw error;
  } finally {
    client.release();
  }
}

export async function getUser(userId: string) {
  if (!userId?.trim()) {
    throw new Error('User ID is required');
  }

  try {
    const result = await pool.query(
      `
      SELECT *
      FROM users
      WHERE id = $1
      `,
      [userId]
    );

    if (result.rows.length === 0) {
      return null;
    }

    return result.rows[0];
  } catch (error) {
    console.error('getUser error:', error);

    throw error;
  }
}

export async function getUserByEmail(email: string) {
  if (!email?.trim()) {
    throw new Error('Email is required');
  }

  try {
    const result = await pool.query(
      `
      SELECT *
      FROM users
      WHERE email = $1
      `,
      [email]
    );

    if (result.rows.length === 0) {
      return null;
    }

    return result.rows[0];
  } catch (error) {
    console.error('getUserByEmail error:', error);

    throw error;
  }
}
