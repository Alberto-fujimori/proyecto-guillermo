const records = require('./records');

function sendError(req, res, error) {
  const code = error.code || error.errno;
  req._sails.log.error(error);
  if (code === 'ER_DUP_ENTRY' || code === 'ER_ROW_IS_REFERENCED_2' || code === 'ER_ROW_IS_REFERENCED') {
    return res.status(409).json({ error: 'El registro ya existe o esta relacionado con otros registros.' });
  }
  if (code === '45000' || error.sqlState === '45000' || code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({ error: 'La operacion no es valida para los datos actuales.' });
  }
  return res.status(500).json({ error: 'Ocurrio un error interno al procesar la solicitud.' });
}

function validId(value) {
  return /^\d+$/.test(String(value)) && Number(value) > 0;
}

function validPayload(entity, body, updating) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return false;
  const allowedFields = updating ? (entity.updateFields || entity.fields) : entity.fields;
  return Object.keys(body).every(key => allowedFields.includes(key))
    && allowedFields.every(field => Object.prototype.hasOwnProperty.call(body, field))
    && entity.validate(body, updating);
}

module.exports = function createRecordController(entityName) {
  const entity = records.getEntity(entityName);
  if (!entity) throw new Error(`Entidad de registros desconocida: ${entityName}`);

  return {
    async list(req, res) {
      try {
        return res.json(await records.list(entity));
      } catch (error) {
        return sendError(req, res, error);
      }
    },

    async find(req, res) {
      if (!validId(req.params.id)) return res.status(400).json({ error: 'Identificador no valido.' });
      try {
        const rows = await records.find(entity, Number(req.params.id));
        if (!rows.length) return res.status(404).json({ error: 'Registro no encontrado.' });
        return res.json(rows[0]);
      } catch (error) {
        return sendError(req, res, error);
      }
    },

    async create(req, res) {
      if (!validPayload(entity, req.body, false)) return res.status(400).json({ error: 'Los datos enviados no son validos.' });
      try {
        const result = await records.create(entity, req.body);
        const id = result[0] && Number(result[0].id);
        if (!Number.isSafeInteger(id) || id < 1) throw new Error('El procedimiento no devolvio un identificador valido.');
        return res.status(201).json({ id });
      } catch (error) {
        return sendError(req, res, error);
      }
    },

    async update(req, res) {
      if (!validId(req.params.id)) return res.status(400).json({ error: 'Identificador no valido.' });
      if (!validPayload(entity, req.body, true)) return res.status(400).json({ error: 'Los datos enviados no son validos.' });
      try {
        const id = Number(req.params.id);
        const existing = await records.find(entity, id);
        if (!existing.length) return res.status(404).json({ error: 'Registro no encontrado.' });
        await records.update(entity, id, req.body);
        return res.json({ message: 'Registro actualizado correctamente.' });
      } catch (error) {
        return sendError(req, res, error);
      }
    },

    async destroy(req, res) {
      if (!validId(req.params.id)) return res.status(400).json({ error: 'Identificador no valido.' });
      try {
        const id = Number(req.params.id);
        const existing = await records.find(entity, id);
        if (!existing.length) return res.status(404).json({ error: 'Registro no encontrado.' });
        await records.remove(entity, id);
        return res.json({ message: 'Registro eliminado correctamente.' });
      } catch (error) {
        return sendError(req, res, error);
      }
    }
  };
};
