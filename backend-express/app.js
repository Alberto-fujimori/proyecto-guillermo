const express = require('express');
const helmet = require('helmet');
const dashboardRoutes = require('./routes/dashboard');
const healthRoutes = require('./routes/health');

const app = express();

app.disable('x-powered-by');
app.use(helmet());
app.use(express.json({ limit: '16kb' }));
app.use('/api', dashboardRoutes);
app.use('/', healthRoutes);
app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada.' }));
app.use((error, req, res, next) => {
  console.error('Error inesperado en Express:', error.message);
  return res.status(500).json({ error: 'Ocurrio un error interno.' });
});

module.exports = app;
