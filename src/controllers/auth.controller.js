const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'comprafacil_secret_key';
const TEMPLATE_HOUSEHOLD_ID = Number(process.env.TEMPLATE_HOUSEHOLD_ID || 1);

const normalizeEmail = (email) => {
  return String(email || '').trim().toLowerCase();
};

const generateToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: '7d'
  });
};

const seedProductsFromTemplate = async (connection, newHouseholdId, newUserId) => {
  const templateHouseholdId = TEMPLATE_HOUSEHOLD_ID;

  if (!templateHouseholdId || templateHouseholdId <= 0) {
    console.warn('TEMPLATE_HOUSEHOLD_ID no está configurado correctamente.');
    return;
  }

  if (Number(newHouseholdId) === Number(templateHouseholdId)) {
    console.warn('El hogar nuevo es igual al hogar plantilla. No se copiarán productos.');
    return;
  }

  const [[existingProducts]] = await connection.query(
    `SELECT COUNT(*) AS total
     FROM products
     WHERE household_id = ?`,
    [newHouseholdId]
  );

  if (Number(existingProducts.total || 0) > 0) {
    console.log(`El hogar ${newHouseholdId} ya tiene productos. No se copiarán productos base.`);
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
        product.priority || 'media',
        product.notes,
        product.image_url,
        newUserId,
        newUserId
      ]
    );
  }

  console.log(`Productos base copiados al nuevo hogar ${newHouseholdId}: ${templateProducts.length}`);
};

const buildAuthResponse = async (userId) => {
  const [rows] = await pool.query(
    `SELECT
      u.id AS user_id,
      u.full_name,
      u.email,
      u.status,
      hm.household_id,
      hm.role,
      h.name AS household_name
    FROM users u
    INNER JOIN household_members hm ON hm.user_id = u.id
    INNER JOIN households h ON h.id = hm.household_id
    WHERE u.id = ?
    ORDER BY hm.id ASC
    LIMIT 1`,
    [userId]
  );

  if (rows.length === 0) {
    throw new Error('El usuario no tiene hogar asociado.');
  }

  const row = rows[0];

  const tokenPayload = {
    user_id: row.user_id,
    email: row.email,
    household_id: row.household_id,
    role: row.role
  };

  const token = generateToken(tokenPayload);

  return {
    token,
    user: {
      id: row.user_id,
      user_id: row.user_id,
      full_name: row.full_name,
      email: row.email,
      status: row.status
    },
    household: {
      id: row.household_id,
      household_id: row.household_id,
      name: row.household_name,
      role: row.role
    }
  };
};

const register = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const fullName =
      req.body.full_name ||
      req.body.fullName ||
      req.body.name ||
      req.body.nombre;

    const email = normalizeEmail(req.body.email || req.body.correo);
    const password = req.body.password || req.body.password_plain || req.body.contrasena;

    const householdName =
      req.body.household_name ||
      req.body.householdName ||
      req.body.home_name ||
      req.body.hogar ||
      `Hogar de ${fullName || 'Usuario'}`;

    if (!fullName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Nombre, correo y contraseña son obligatorios.'
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'La contraseña debe tener al menos 6 caracteres.'
      });
    }

    await connection.beginTransaction();

    const [existingUser] = await connection.query(
      `SELECT id
       FROM users
       WHERE LOWER(TRIM(email)) = ?
       LIMIT 1`,
      [email]
    );

    if (existingUser.length > 0) {
      await connection.rollback();

      return res.status(409).json({
        success: false,
        message: 'Ya existe un usuario registrado con ese correo.'
      });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);

    const [userResult] = await connection.query(
      `INSERT INTO users (
        full_name,
        email,
        password_hash,
        status
      ) VALUES (?, ?, ?, ?)`,
      [
        String(fullName).trim(),
        email,
        passwordHash,
        'active'
      ]
    );

    const userId = userResult.insertId;

    const [householdResult] = await connection.query(
      `INSERT INTO households (
        name,
        owner_user_id,
        currency
      ) VALUES (?, ?, ?)`,
      [
        String(householdName).trim(),
        userId,
        'USD'
      ]
    );

    const householdId = householdResult.insertId;

    await connection.query(
      `INSERT INTO household_members (
        household_id,
        user_id,
        role
      ) VALUES (?, ?, ?)`,
      [
        householdId,
        userId,
        'admin'
      ]
    );

    await connection.query(
      `INSERT INTO exchange_rates (
        household_id,
        rate_date,
        bcv_rate,
        binance_rate,
        custom_rate,
        source
      ) VALUES (?, CURDATE(), 0, 0, 0, ?)`,
      [
        householdId,
        'inicial'
      ]
    );

    await seedProductsFromTemplate(connection, householdId, userId);

    await connection.commit();

    const authData = await buildAuthResponse(userId);

    return res.status(201).json({
      success: true,
      message: 'Cuenta creada correctamente.',
      ...authData
    });

  } catch (error) {
    await connection.rollback();

    console.error('Error registrando usuario:', error);

    return res.status(500).json({
      success: false,
      message: 'Error interno registrando usuario.',
      error: error.message
    });

  } finally {
    connection.release();
  }
};

const login = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email || req.body.correo);
    const password = req.body.password || req.body.contrasena;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Correo y contraseña son obligatorios.'
      });
    }

    const [users] = await pool.query(
      `SELECT 
        id,
        full_name,
        email,
        password_hash,
        status
      FROM users
      WHERE LOWER(TRIM(email)) = ?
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

    const isValidPassword = await bcrypt.compare(
      String(password),
      String(user.password_hash || '')
    );

    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas.'
      });
    }

    const authData = await buildAuthResponse(user.id);

    return res.json({
      success: true,
      message: 'Inicio de sesión correcto.',
      ...authData
    });

  } catch (error) {
    console.error('Error iniciando sesión:', error);

    return res.status(500).json({
      success: false,
      message: 'Error interno iniciando sesión.',
      error: error.message
    });
  }
};

const me = async (req, res) => {
  try {
    const userId = req.user.user_id || req.user.id;

    const [rows] = await pool.query(
      `SELECT
        u.id AS user_id,
        u.full_name,
        u.email,
        u.status,
        hm.household_id,
        hm.role,
        h.name AS household_name
      FROM users u
      INNER JOIN household_members hm ON hm.user_id = u.id
      INNER JOIN households h ON h.id = hm.household_id
      WHERE u.id = ?
      ORDER BY hm.id ASC
      LIMIT 1`,
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado.'
      });
    }

    const row = rows[0];

    return res.json({
      success: true,
      user: {
        id: row.user_id,
        user_id: row.user_id,
        full_name: row.full_name,
        email: row.email,
        status: row.status
      },
      household: {
        id: row.household_id,
        household_id: row.household_id,
        name: row.household_name,
        role: row.role
      }
    });

  } catch (error) {
    console.error('Error consultando usuario actual:', error);

    return res.status(500).json({
      success: false,
      message: 'Error interno consultando usuario actual.',
      error: error.message
    });
  }
};

module.exports = {
  register,
  login,
  me,

  // Alias por compatibilidad si sus rutas usan otros nombres
  registerUser: register,
  loginUser: login,
  getMe: me
};