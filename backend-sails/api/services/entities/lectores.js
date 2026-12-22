const { requiredText, optionalText, optionalEmail } = require('../recordValidation');

module.exports = {
  list: 'sp_listar_lectores',
  get: 'sp_obtener_lector',
  create: 'sp_crear_lector',
  update: 'sp_actualizar_lector',
  remove: 'sp_eliminar_lector',
  fields: ['nombres', 'apellidos', 'dni', 'correo', 'telefono'],
  validate(input) {
    return requiredText(input.nombres, 100)
      && requiredText(input.apellidos, 100)
      && typeof input.dni === 'string'
      && /^\d{8}$/.test(input.dni)
      && optionalEmail(input.correo)
      && optionalText(input.telefono, 20);
  }
};
