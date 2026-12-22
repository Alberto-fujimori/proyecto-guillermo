const database = require('./database');

function safeCount(value) {
  const count = typeof value === 'bigint' ? Number(value) : value;
  if (!Number.isSafeInteger(count) || count < 0) {
    throw new Error('El procedimiento devolvio un indicador fuera del rango seguro.');
  }
  return count;
}

module.exports = {
  async getSummary() {
    const result = await database.query('CALL sp_resumen_biblioteca()');
    const rows = Array.isArray(result[0]) ? result[0] : result;
    const summary = rows.find(row => row && typeof row === 'object' && row.total_libros !== undefined);
    if (!summary) throw new Error('El procedimiento no devolvio los indicadores esperados.');
    return {
      total_libros: safeCount(summary.total_libros),
      total_lectores: safeCount(summary.total_lectores),
      total_categorias: safeCount(summary.total_categorias),
      prestamos_activos: safeCount(summary.prestamos_activos)
    };
  }
};
