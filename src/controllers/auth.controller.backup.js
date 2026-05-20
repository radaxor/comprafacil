const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const generateToken = require('../utils/generateToken');

const seedProductsFromTemplate = async (connection, newHouseholdId, newUserId) => {
  const templateHouseholdId = Number(process.env.TEMPLATE_HOUSEHOLD_ID || 1);

  if (!templateHouseholdId || templateHouseholdId <= 0) {
    console.warn('TEMPLATE_HOUSEHOLD_ID no está configurado correctamente.');
    return;
  }

  const [[existingProducts]] = await connection.query(
    `SELECT COUNT(*) AS total
     FROM products
     WHERE household_id = ?`,
    [newHouseholdId]
  );

  if (Number(existingProducts.total || 0) > 0) {
    return;
  }

  const [templateProducts] = await connection.query(
    `SELECT 
      category_id,
      name,
      brand,
      description,
      unit,
      current_price_usd,
      previous_price_usd,
      default_quantity,
      is_frequent,
      priority,
      notes,
      image_url
    FROM products
    WHERE household_id = ?
    ORDER BY category_id ASC, name ASC`,
    [templateHouseholdId]
  );

  if (templateProducts.length === 0) {
    console.warn(`No hay productos plantilla en household_id ${templateHouseholdId}.`);
    return;
  }

  for (const product of templateProducts) {
    await connection.query(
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
        image_url,
        created_by,
        updated_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?)`,
      [
        newHouseholdId,
        product.category_id,
        product.name,
        product.brand,
        product.description,
        product.unit,
        product.current_price_usd,
        product.previous_price_usd,
        product.default_quantity,
        product.is_frequent,
        product.priority,
        product.notes,
        product.image_url,
        newUserId,
        newUserId
      ]
    );
  }

  console.log(
    `Productos base copiados al nuevo hogar ${newHouseholdId}: ${templateProducts.length}`
  );
};



const register = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const {
      full_name,
      email,
      password,
      household_name
    } = req.body;

    if (!full_name || !email || !password || !household_name) {
      return res.status(400).json({
        success: false,
        message: 'Nombre, correo, contraseña y nombre del hogar son obligatorios.'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'La contraseña debe tener al menos 8 caracteres.'
      });
    }

    const [existingUser] = await connection.query(
      'SELECT id FROM users WHERE email = ? LIMIT 1',
      [email]
    );

    if (existingUser.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Ya existe un usuario registrado con ese correo.'
      });
    }

    await connection.beginTransaction();

    const passwordHash = await bcrypt.hash(password, 10);

    const [userResult] = await connection.query(
      `INSERT INTO users (full_name, email, password_hash)
       VALUES (?, ?, ?)`,
      [full_name, email, passwordHash]
    );

    const userId = userResult.insertId;

    const [householdResult] = await connection.query(
      `INSERT INTO households (name, owner_user_id, currency)
       VALUES (?, ?, ?)`,
      [household_name, userId, 'USD']
    );

    const householdId = householdResult.insertId;

    await connection.query(
      `INSERT INTO household_members (household_id, user_id, role)
       VALUES (?, ?, ?)`,
      [householdId, userId, 'admin']
      
    );
    await seedProductsFromTemplate(connection, householdId, userId);
    await connection.query(
      `INSERT INTO exchange_rates 
       (household_id, rate_date, bcv_rate, binance_rate, custom_rate, source)
       VALUES (?, CURDATE(), ?, ?, ?, ?)`,
      [householdId, 36.50, 39.20, 38.00, 'demo']
    );

    await connection.commit();

    const token = generateToken({
      user_id: userId,
      household_id: householdId,
      role: 'admin'
    });

    res.status(201).json({
      success: true,
      message: 'Usuario registrado correctamente.',
      token,
      user: {
        id: userId,
        full_name,
        email
      },
      household: {
        id: householdId,
        name: household_name,
        role: 'admin'
      }
    });

  } catch (error) {
    await connection.rollback();

    console.error('Error en registro:', error);

    res.status(500).json({
      success: false,
      message: 'Error interno al registrar usuario.',
      error: error.message
    });

  } finally {
    connection.release();
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Correo y contraseña son obligatorios.'
      });
    }

    const [users] = await pool.query(
      `SELECT id, full_name, email, password_hash, status
       FROM users
       WHERE email = ?
       LIMIT 1`,
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas.'
      });
    }

    const user = users[0];

    if (user.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'El usuario está inactivo.'
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas.'
      });
    }

    const [memberships] = await pool.query(
      `SELECT 
        hm.household_id,
        hm.role,
        h.name AS household_name
       FROM household_members hm
       INNER JOIN households h ON h.id = hm.household_id
       WHERE hm.user_id = ?
       ORDER BY hm.id ASC
       LIMIT 1`,
      [user.id]
    );

    if (memberships.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'El usuario no pertenece a ningún hogar.'
      });
    }

    const membership = memberships[0];

    const token = generateToken({
      user_id: user.id,
      household_id: membership.household_id,
      role: membership.role
    });

    res.json({
      success: true,
      message: 'Inicio de sesión correcto.',
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email
      },
      household: {
        id: membership.household_id,
        name: membership.household_name,
        role: membership.role
      }
    });

  } catch (error) {
    console.error('Error en login:', error);

    res.status(500).json({
      success: false,
      message: 'Error interno al iniciar sesión.',
      error: error.message
    });
  }
};

const me = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT 
        u.id,
        u.full_name,
        u.email,
        hm.household_id,
        hm.role,
        h.name AS household_name
       FROM users u
       INNER JOIN household_members hm ON hm.user_id = u.id
       INNER JOIN households h ON h.id = hm.household_id
       WHERE u.id = ? AND hm.household_id = ?
       LIMIT 1`,
      [req.user.user_id, req.user.household_id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado.'
      });
    }

    res.json({
      success: true,
      user: rows[0]
    });

  } catch (error) {
    console.error('Error consultando usuario:', error);

    res.status(500).json({
      success: false,
      message: 'Error interno consultando usuario.',
      error: error.message
    });
  }
};

module.exports = {
  register,
  login,
  me
};