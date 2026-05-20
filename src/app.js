const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

const pool = require('./config/db');

const authRoutes = require('./routes/auth.routes');
const productsRoutes = require('./routes/products.routes');
const purchasesRoutes = require('./routes/purchases.routes');
const ratesRoutes = require('./routes/rates.routes');
const statsRoutes = require('./routes/stats.routes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

/*
|--------------------------------------------------------------------------
| API principal
|--------------------------------------------------------------------------
*/

app.get('/api', (req, res) => {
  res.json({
    app: 'CompraFacil API',
    status: 'running',
    version: '1.0.0'
  });
});

app.get('/api/test-db', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT 1 AS result');

    res.json({
      success: true,
      message: 'Conexión a MySQL exitosa',
      result: rows[0]
    });
  } catch (error) {
    console.error('Error conectando a MySQL:', error);

    res.status(500).json({
      success: false,
      message: 'Error conectando a MySQL',
      error: error.message
    });
  }
});

app.get('/api/system/tables', async (req, res) => {
  try {
    const [tables] = await pool.query('SHOW TABLES');

    res.json({
      success: true,
      total: tables.length,
      tables
    });
  } catch (error) {
    console.error('Error consultando tablas:', error);

    res.status(500).json({
      success: false,
      message: 'Error consultando tablas',
      error: error.message
    });
  }
});

/*
|--------------------------------------------------------------------------
| Rutas API del sistema
|--------------------------------------------------------------------------
*/

app.use('/api/auth', authRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/purchases', purchasesRoutes);
app.use('/api/rates', ratesRoutes);
app.use('/api/stats', statsRoutes);

/*
|--------------------------------------------------------------------------
| Frontend React compilado
|--------------------------------------------------------------------------
| Esta parte permite abrir CompraFacil desde:
| http://localhost:4000
| http://IP_LOCAL:4000
| http://IP_PUBLICA:4000
|--------------------------------------------------------------------------
*/

const frontendPath = path.join(__dirname, '..', 'frontend', 'dist');

app.use(express.static(frontendPath));

app.use((req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

/*
|--------------------------------------------------------------------------
| Servidor
|--------------------------------------------------------------------------
*/

const PORT = process.env.PORT || 4000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor CompraFacil corriendo en http://0.0.0.0:${PORT}`);
});
