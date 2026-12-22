const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const environment = require('../config/environment');

try {
  const settings = environment.load();
  require('sails').lift({
    explicitHost: settings.bindAddress,
    port: settings.sailsPort
  }, error => {
    if (error) {
      console.error('No fue posible iniciar la API Sails:', error.message);
      process.exitCode = 1;
      return;
    }
    console.log(`API de biblioteca escuchando en http://${settings.bindAddress}:${settings.sailsPort}`);
  });
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
