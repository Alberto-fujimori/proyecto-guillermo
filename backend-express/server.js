const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const environment = require('../config/environment');
let server;
let database;

try {
  const settings = environment.load({ requireSessionSecret: false });
  const app = require('./app');
  database = require('./services/database');
  server = app.listen(settings.expressPort, settings.bindAddress, () => {
    console.log(`Servicio de reportes Express escuchando en http://${settings.bindAddress}:${settings.expressPort}`);
  });
  server.on('error', error => {
    console.error('No fue posible iniciar el servicio Express:', error.message);
    process.exitCode = 1;
  });
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

async function shutdown() {
  if (!server || !database) return;
  server.close(async error => {
    if (error) {
      console.error('Error al cerrar el servidor Express:', error.message);
      process.exitCode = 1;
    }
    try {
      await database.close();
    } catch (closeError) {
      console.error('Error al cerrar el pool de MariaDB:', closeError.message);
      process.exitCode = 1;
    }
  });
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
