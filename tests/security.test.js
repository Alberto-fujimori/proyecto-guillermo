const assert = require('node:assert/strict');
const test = require('node:test');
const environment = require('../config/environment');
const category = require('../backend-sails/api/services/entities/categorias');
const securityHeaders = require('../backend-sails/config/http').http.middleware.securityHeaders;

const environmentKeys = [
  'DB_HOST',
  'DB_PORT',
  'DB_USER',
  'DB_PASSWORD',
  'DB_NAME',
  'SESSION_SECRET',
  'BIND_ADDRESS',
  'SAILS_PORT',
  'EXPRESS_PORT',
  'FRONTEND_ORIGIN',
  'EXPRESS_SERVICE_URL'
];
const originalEnvironment = Object.fromEntries(
  environmentKeys.map(key => [key, process.env[key]])
);

function setValidEnvironment() {
  Object.assign(process.env, {
    DB_HOST: '127.0.0.1',
    DB_PORT: '3306',
    DB_USER: 'test_user',
    DB_PASSWORD: 'test-only-password',
    DB_NAME: 'biblioteca_prestamos',
    SESSION_SECRET: 'test-only-session-secret-with-more-than-32-characters',
    BIND_ADDRESS: '127.0.0.1',
    SAILS_PORT: '1337',
    EXPRESS_PORT: '3001',
    FRONTEND_ORIGIN: 'http://localhost:8080',
    EXPRESS_SERVICE_URL: 'http://127.0.0.1:3001'
  });
}

function restoreEnvironment() {
  environmentKeys.forEach(key => {
    if (originalEnvironment[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnvironment[key];
  });
}

test('requires explicit secrets and validates service origins', () => {
  setValidEnvironment();
  try {
    const config = environment.load();
    assert.equal(config.database.user, 'test_user');
    assert.equal(config.bindAddress, '127.0.0.1');
    assert.throws(() => {
      process.env.DB_PASSWORD = '';
      environment.load();
    }, /DB_PASSWORD/);
    setValidEnvironment();
    assert.throws(() => {
      process.env.SESSION_SECRET = 'short';
      environment.load();
    }, /32 caracteres/);
    setValidEnvironment();
    assert.throws(() => {
      process.env.FRONTEND_ORIGIN = 'https://example.test/path';
      environment.load();
    }, /origen/);
  } finally {
    restoreEnvironment();
  }
});

test('allows the reports server to run without the Sails session secret', () => {
  setValidEnvironment();
  delete process.env.SESSION_SECRET;
  try {
    assert.doesNotThrow(() => environment.load({ requireSessionSecret: false }));
    assert.throws(() => environment.load(), /SESSION_SECRET/);
  } finally {
    restoreEnvironment();
  }
});

test('validates category fields on the server', () => {
  assert.equal(category.validate({ nombre: 'Ciencia', descripcion: '' }), true);
  assert.equal(category.validate({ nombre: ' ', descripcion: null }), false);
  assert.equal(category.validate({ nombre: 'x'.repeat(81), descripcion: null }), false);
});

test('blocks cross-origin writes and adds privacy headers', () => {
  const headers = {};
  let statusCode = 200;
  let continued = false;
  const response = {
    removeHeader(name) {
      delete headers[name];
    },
    setHeader(name, value) {
      headers[name] = value;
    },
    status(code) {
      statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };

  securityHeaders({
    method: 'POST',
    headers: { origin: 'https://attacker.example' }
  }, response, () => {
    continued = true;
  });

  assert.equal(statusCode, 403);
  assert.equal(continued, false);
  assert.equal(headers['Cache-Control'], 'no-store');
  assert.equal(response.body.error, 'Origen no permitido.');
});
