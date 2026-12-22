const database = require('../services/database');

module.exports = {
  async get(req, res) {
    try {
      await database.query('SELECT 1');
      return res.json({ status: 'ok', service: 'express', database: 'connected' });
    } catch (error) {
      console.error('Fallo de conexion MariaDB:', error.message);
      return res.status(503).json({ error: 'El servicio Express no puede conectarse a MariaDB.' });
    }
  }
};
