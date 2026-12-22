const dashboardService = require('../services/dashboardService');

module.exports = {
  async get(req, res) {
    try {
      return res.json(await dashboardService.getSummary());
    } catch (error) {
      console.error('Fallo al obtener el resumen:', error.message);
      return res.status(500).json({ error: 'No fue posible obtener el resumen de la biblioteca.' });
    }
  }
};
