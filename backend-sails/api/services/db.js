const mariadb = require('mariadb');
const environment = require('../../../config/environment');

const { database } = environment.load({ requireSessionSecret: false });
const pool = mariadb.createPool({
  ...database,
  connectionLimit: 5,
  acquireTimeout: 10000
});

module.exports = {
  query: (sql, values) => pool.query(sql, values),
  close: () => pool.end()
};
