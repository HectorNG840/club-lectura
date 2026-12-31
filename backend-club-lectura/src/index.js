const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./config/db');
const authRoutes = require('./rutas/auth.routes');
const clubesRoutes = require('./rutas/clubes.routes');
const librosRoutes = require('./rutas/libros.routes');
const adminRoutes = require('./rutas/admin.routes');
const forosRoutes = require('./rutas/foros.routes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);

app.get('/api/health', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT 1 + 1 AS result');
    res.json({ status: 'OK', db: 'Conectado a MariaDB', test: rows[0].result });
  } catch (error) {
    console.error('Error conectando a MariaDB:', error);
    res.status(500).json({ status: 'ERROR', message: 'Fallo al conectar con la base de datos' });
  }
});

app.use('/api/clubes', clubesRoutes);

app.use('/api/libros', librosRoutes);

app.use('/api/admin', adminRoutes);

app.use('/api', forosRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
