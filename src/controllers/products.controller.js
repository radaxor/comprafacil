const pool = require('../config/db');

const getProducts = async (req, res) => {
  try {
    const householdId = req.user.household_id;

    const [products] = await pool.query(
      `SELECT 
        p.id,
        p.household_id,
        p.category_id,
        c.name AS category_name,
        p.name,
        p.brand,
        p.description,
        p.unit,
        p.current_price_usd,
        p.previous_price_usd,
        p.default_quantity,
        p.is_selected,
        p.is_frequent,
        p.priority,
        p.notes,
        p.created_at,
        p.updated_at
      FROM products p
      INNER JOIN categories c ON c.id = p.category_id
      WHERE p.household_id = ?
      ORDER BY p.name ASC`,
      [householdId]
    );

    res.json({
      success: true,
      total: products.length,
      products
    });

  } catch (error) {
    console.error('Error listando productos:', error);

    res.status(500).json({
      success: false,
      message: 'Error interno listando productos.',
      error: error.message
    });
  }
};

const getProductById = async (req, res) => {
  try {
    const householdId = req.user.household_id;
    const { id } = req.params;

    const [rows] = await pool.query(
      `SELECT 
        p.*,
        c.name AS category_name
      FROM products p
      INNER JOIN categories c ON c.id = p.category_id
      WHERE p.id = ? AND p.household_id = ?
      LIMIT 1`,
      [id, householdId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado.'
      });
    }

    res.json({
      success: true,
      product: rows[0]
    });

  } catch (error) {
    console.error('Error consultando producto:', error);

    res.status(500).json({
      success: false,
      message: 'Error interno consultando producto.',
      error: error.message
    });
  }
};

const createProduct = async (req, res) => {
  try {
    const householdId = req.user.household_id;
    const userId = req.user.user_id;

    const {
      category_id,
      name,
      brand,
      description,
      unit,
      current_price_usd,
      default_quantity,
      is_frequent,
      priority,
      notes
    } = req.body;

    if (!category_id || !name) {
      return res.status(400).json({
        success: false,
        message: 'La categoría y el nombre del producto son obligatorios.'
      });
    }

    const [categoryRows] = await pool.query(
      `SELECT id FROM categories 
       WHERE id = ? AND (household_id IS NULL OR household_id = ?)
       LIMIT 1`,
      [category_id, householdId]
    );

    if (categoryRows.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'La categoría seleccionada no existe o no pertenece al hogar.'
      });
    }

    const [result] = await pool.query(
      `INSERT INTO products (
        household_id,
        category_id,
        name,
        brand,
        description,
        unit,
        current_price_usd,
        previous_price_usd,
        default_quantity,
        is_selected,
        is_frequent,
        priority,
        notes,
        created_by,
        updated_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        householdId,
        category_id,
        name,
        brand || null,
        description || null,
        unit || 'unidad',
        Number(current_price_usd || 0),
        0,
        Number(default_quantity || 1),
        false,
        Boolean(is_frequent),
        priority || 'media',
        notes || null,
        userId,
        userId
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Producto creado correctamente.',
      product_id: result.insertId
    });

  } catch (error) {
    console.error('Error creando producto:', error);

    res.status(500).json({
      success: false,
      message: 'Error interno creando producto.',
      error: error.message
    });
  }
};

const updateProduct = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const householdId = req.user.household_id;
    const userId = req.user.user_id;
    const { id } = req.params;

    const {
      category_id,
      name,
      brand,
      description,
      unit,
      current_price_usd,
      default_quantity,
      is_frequent,
      priority,
      notes
    } = req.body;

    const [existingRows] = await connection.query(
      `SELECT * FROM products WHERE id = ? AND household_id = ? LIMIT 1`,
      [id, householdId]
    );

    if (existingRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado.'
      });
    }

    const existingProduct = existingRows[0];

    await connection.beginTransaction();

    const oldPrice = Number(existingProduct.current_price_usd || 0);
    const newPrice = Number(current_price_usd || 0);

    await connection.query(
      `UPDATE products SET
        category_id = ?,
        name = ?,
        brand = ?,
        description = ?,
        unit = ?,
        previous_price_usd = ?,
        current_price_usd = ?,
        default_quantity = ?,
        is_frequent = ?,
        priority = ?,
        notes = ?,
        updated_by = ?
      WHERE id = ? AND household_id = ?`,
      [
        category_id || existingProduct.category_id,
        name || existingProduct.name,
        brand || null,
        description || null,
        unit || 'unidad',
        oldPrice,
        newPrice,
        Number(default_quantity || 1),
        Boolean(is_frequent),
        priority || 'media',
        notes || null,
        userId,
        id,
        householdId
      ]
    );

    if (oldPrice !== newPrice) {
      const differenceUsd = newPrice - oldPrice;
      const differencePercentage = oldPrice > 0
        ? ((newPrice - oldPrice) / oldPrice) * 100
        : 0;

      await connection.query(
        `INSERT INTO price_history (
          household_id,
          product_id,
          old_price_usd,
          new_price_usd,
          difference_usd,
          difference_percentage,
          changed_by,
          week_number,
          year,
          notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, WEEK(CURDATE(), 1), YEAR(CURDATE()), ?)`,
        [
          householdId,
          id,
          oldPrice,
          newPrice,
          differenceUsd,
          differencePercentage,
          userId,
          'Cambio automático desde edición de producto'
        ]
      );
    }

    await connection.commit();

    res.json({
      success: true,
      message: 'Producto actualizado correctamente.'
    });

  } catch (error) {
    await connection.rollback();

    console.error('Error actualizando producto:', error);

    res.status(500).json({
      success: false,
      message: 'Error interno actualizando producto.',
      error: error.message
    });

  } finally {
    connection.release();
  }
};

const deleteProduct = async (req, res) => {
  try {
    const householdId = req.user.household_id;
    const { id } = req.params;

    const [result] = await pool.query(
      `DELETE FROM products WHERE id = ? AND household_id = ?`,
      [id, householdId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado.'
      });
    }

    res.json({
      success: true,
      message: 'Producto eliminado correctamente.'
    });

  } catch (error) {
    console.error('Error eliminando producto:', error);

    res.status(500).json({
      success: false,
      message: 'Error interno eliminando producto.',
      error: error.message
    });
  }
};

const toggleProduct = async (req, res) => {
  try {
    const householdId = req.user.household_id;
    const { id } = req.params;

    const [rows] = await pool.query(
      `SELECT is_selected FROM products WHERE id = ? AND household_id = ? LIMIT 1`,
      [id, householdId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado.'
      });
    }

    const newStatus = !Boolean(rows[0].is_selected);

    await pool.query(
      `UPDATE products SET is_selected = ? WHERE id = ? AND household_id = ?`,
      [newStatus, id, householdId]
    );

    res.json({
      success: true,
      message: newStatus ? 'Producto marcado para comprar.' : 'Producto desmarcado.',
      is_selected: newStatus
    });

  } catch (error) {
    console.error('Error marcando producto:', error);

    res.status(500).json({
      success: false,
      message: 'Error interno marcando producto.',
      error: error.message
    });
  }
};

const getCategories = async (req, res) => {
  try {
    const householdId = req.user.household_id;

    const [categories] = await pool.query(
      `SELECT id, name, description, is_default
       FROM categories
       WHERE household_id IS NULL OR household_id = ?
       ORDER BY name ASC`,
      [householdId]
    );

    res.json({
      success: true,
      categories
    });

  } catch (error) {
    console.error('Error listando categorías:', error);

    res.status(500).json({
      success: false,
      message: 'Error interno listando categorías.',
      error: error.message
    });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleProduct,
  getCategories
};