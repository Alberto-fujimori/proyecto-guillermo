function required(name) {
  const value = process.env[name];
  if (!value || !value.trim() || value.startsWith('replace-with-')) {
    throw new Error(`Configure ${name} en el archivo .env antes de iniciar los servidores.`);
  }
  return value;
}

function port(name, fallback) {
  const value = Number(process.env[name] || fallback);
  if (!Number.isInteger(value) || value < 1 || value > 65535) {
    throw new Error(`${name} debe ser un puerto valido entre 1 y 65535.`);
  }
  return value;
}

function load({ requireSessionSecret = true } = {}) {
  const sessionSecret = requireSessionSecret ? required('SESSION_SECRET') : process.env.SESSION_SECRET;
  if (sessionSecret && sessionSecret.length < 32) {
    throw new Error('SESSION_SECRET debe tener al menos 32 caracteres.');
  }

  const frontendOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:8080';
  let parsedOrigin;
  try {
    parsedOrigin = new URL(frontendOrigin);
  } catch {
    throw new Error('FRONTEND_ORIGIN debe ser una URL valida.');
  }
  if (!['http:', 'https:'].includes(parsedOrigin.protocol) || parsedOrigin.origin !== frontendOrigin) {
    throw new Error('FRONTEND_ORIGIN debe contener solo el origen, sin ruta.');
  }

  const expressPort = port('EXPRESS_PORT', 3001);
  const sailsPort = port('SAILS_PORT', 1337);
  const expressServiceUrl = process.env.EXPRESS_SERVICE_URL || `http://127.0.0.1:${expressPort}`;
  let parsedExpressUrl;
  try {
    parsedExpressUrl = new URL(expressServiceUrl);
  } catch {
    throw new Error('EXPRESS_SERVICE_URL debe ser una URL valida.');
  }
  if (!['http:', 'https:'].includes(parsedExpressUrl.protocol) || parsedExpressUrl.pathname !== '/') {
    throw new Error('EXPRESS_SERVICE_URL debe contener el origen del servicio Express.');
  }

  return {
    bindAddress: process.env.BIND_ADDRESS || '127.0.0.1',
    database: {
      host: required('DB_HOST'),
      port: port('DB_PORT', 3306),
      user: required('DB_USER'),
      password: required('DB_PASSWORD'),
      database: required('DB_NAME')
    },
    expressPort,
    expressServiceUrl,
    frontendOrigin,
    sailsPort,
    sessionSecret
  };
}

module.exports = { load };
