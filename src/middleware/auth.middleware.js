const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'comprafacil_secret_key';

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';

    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Token no proporcionado.'
      });
    }

    const token = authHeader.split(' ')[1];

    const decoded = jwt.verify(token, JWT_SECRET);

    req.user = {
      user_id: decoded.user_id,
      email: decoded.email,
      household_id: decoded.household_id,
      role: decoded.role
    };

    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Token inválido o expirado.'
    });
  }
};

module.exports = authMiddleware;