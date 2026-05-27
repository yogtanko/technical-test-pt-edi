const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_12345';

const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer <token>"

  if (!token) {
    return res.status(401).json({ error: 'Akses ditolak. Token tidak ditemukan' });
  }

  try {
    const verified = jwt.verify(token, JWT_SECRET);
    req.user = verified; // Store user details in request object
    next();
  } catch (error) {
    res.status(400).json({ error: 'Token tidak valid' });
  }
};

module.exports = verifyToken;
