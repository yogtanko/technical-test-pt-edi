const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const biodataRoutes = require('./routes/biodataRoutes');
const { checkHealth } = require('./controllers/authController');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// Routes
app.get('/api/health', checkHealth);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/biodata', biodataRoutes);

// Simple Greeting Endpoint
app.get('/api/message', (req, res) => {
  res.json({ message: 'Hello from Node.js Backend!' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
