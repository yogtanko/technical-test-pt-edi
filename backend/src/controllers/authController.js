const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_12345';

// 1. Check Health & DB Connection
const checkHealth = async (req, res) => {
  const status = {
    status: 'UP',
    timestamp: new Date(),
    database: 'DISCONNECTED'
  };

  if (pool) {
    try {
      const dbResult = await pool.query('SELECT NOW()');
      if (dbResult.rows.length > 0) {
        status.database = 'CONNECTED';
      }
    } catch (err) {
      console.error('Database connection test failed:', err.message);
      status.database = 'ERROR: ' + err.message;
    }
  }

  res.json(status);
};

// 2. Signup
const signup = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email dan password harus diisi' });
  }

  if (!pool) {
    return res.status(500).json({ error: 'Database tidak terkoneksi' });
  }

  try {
    const userExist = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userExist.rows.length > 0) {
      return res.status(400).json({ error: 'Email sudah terdaftar' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await pool.query(
      'INSERT INTO users (email, password, role) VALUES ($1, $2, $3) RETURNING id, email, role',
      [email, hashedPassword, 'user']
    );

    res.status(201).json({
      message: 'Registrasi berhasil',
      user: newUser.rows[0]
    });
  } catch (error) {
    console.error('Signup error:', error.message);
    res.status(500).json({ error: 'Terjadi kesalahan pada server: ' + error.message });
  }
};

// 3. Login
const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email dan password harus diisi' });
  }

  if (!pool) {
    return res.status(500).json({ error: 'Database tidak terkoneksi' });
  }

  try {
    const userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userResult.rows.length === 0) {
      return res.status(400).json({ error: 'Email atau password salah' });
    }

    const user = userResult.rows[0];

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Email atau password salah' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      message: 'Login berhasil',
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ error: 'Terjadi kesalahan pada server: ' + error.message });
  }
};

// 4. Get Profile (Protected)
const getProfile = async (req, res) => {
  // req.user is set by verifyToken middleware
  res.json({
    message: 'Verifikasi sukses',
    user: req.user
  });
};

module.exports = {
  checkHealth,
  signup,
  login,
  getProfile
};
