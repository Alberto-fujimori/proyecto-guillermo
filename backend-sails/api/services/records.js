const db = require('./db');
const entities = {
  categorias: require('./entities/categorias'),
  libros: require('./entities/libros'),
  lectores: require('./entities/lectores'),
  prestamos: require('./entities/prestamos')
};

function procedureRows(result) {
  if (!Array.isArray(result)) return [];
  const rows = Array.isArray(result[0]) ? result[0] : result;
  return rows.filter(row => row && typeof row === 'object' && !Array.isArray(row));
}

function getEntity(name) {
  return entities[name] || null;
}

function argumentsFor(entity, input, updating) {
  const fields = updating ? (entity.updateFields || entity.fields) : entity.fields;
  return fields.map(field => {
    const value = input[field];
    if (['descripcion', 'isbn', 'anio', 'correo', 'telefono', 'fecha_devolucion'].includes(field)
      && (value === '' || value === undefined)) return null;
    if (['categoria_id', 'anio', 'ejemplares', 'libro_id', 'lector_id'].includes(field)) {
      return value == null || value === '' ? null : Number(value);
    }
    return value;
  });
}

async function call(procedure, args) {
  const placeholders = args.length ? args.map(() => '?').join(',') : '';
  return procedureRows(await db.query(`CALL ${procedure}(${placeholders})`, args));
}

module.exports = {
  getEntity,
  list: entity => call(entity.list, []),
  find: (entity, id) => call(entity.get, [id]),
  create: (entity, input) => call(entity.create, argumentsFor(entity, input, false)),
  update: (entity, id, input) => call(entity.update, [id, ...argumentsFor(entity, input, true)]),
  remove: (entity, id) => call(entity.remove, [id]),
  health: async () => {
    await db.query('SELECT 1 AS connected');
    return { database: 'connected' };
  }
};
