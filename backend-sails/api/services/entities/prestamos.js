const {
  positiveInteger,
  validDate,
  optionalDate
} = require('../recordValidation');

module.exports = {
  list: 'sp_listar_prestamos',
  get: 'sp_obtener_prestamo',
  create: 'sp_crear_prestamo',
  update: 'sp_actualizar_prestamo',
  remove: 'sp_eliminar_prestamo',
  fields: ['libro_id', 'lector_id', 'fecha_prestamo', 'fecha_devolucion', 'estado'],
  updateFields: ['fecha_prestamo', 'fecha_devolucion', 'estado'],
  validate(input, updating) {
    const associationsValid = updating
      || (positiveInteger(input.libro_id) && positiveInteger(input.lector_id));
    const datesValid = validDate(input.fecha_prestamo)
      && optionalDate(input.fecha_devolucion)
      && (!input.fecha_devolucion || input.fecha_devolucion >= input.fecha_prestamo);
    return associationsValid && datesValid && ['activo', 'devuelto'].includes(input.estado)
      && (input.estado !== 'devuelto' || Boolean(input.fecha_devolucion));
  }
};
