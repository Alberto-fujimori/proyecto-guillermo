const records = require('../services/records');
const expressClient = require('../services/expressClient');

module.exports = {
  async health(req, res) {
    try {
      const status = await records.health();
      return res.json({ status: 'ok', ...status });
    } catch (error) {
      req._sails.log.error(error);
      return res.status(503).json({ error: 'No fue posible consultar MariaDB.' });
    }
  },

  async dashboard(req, res) {
    try {
      return res.json(await expressClient.dashboard(req._sails.config.custom.expressServiceUrl));
    } catch (error) {
      req._sails.log.error(error);
      return res.status(502).json({ error: 'No fue posible consultar el servicio de reportes Express.' });
    }
  }
};
