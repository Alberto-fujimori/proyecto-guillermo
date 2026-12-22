const { requiredText, optionalText } = require('../recordValidation');

module.exports = {
  list: 'sp_listar_categorias',
  get: 'sp_obtener_categoria',
  create: 'sp_crear_categoria',
  update: 'sp_actualizar_categoria',
  remove: 'sp_eliminar_categoria',
  fields: ['nombre', 'descripcion'],
  validate(input) {
    return requiredText(input.nombre, 80) && optionalText(input.descripcion, 255);
  }
};
