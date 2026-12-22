const {
  requiredText,
  optionalText,
  positiveInteger,
  optionalInteger
} = require('../recordValidation');

module.exports = {
  list: 'sp_listar_libros',
  get: 'sp_obtener_libro',
  create: 'sp_crear_libro',
  update: 'sp_actualizar_libro',
  remove: 'sp_eliminar_libro',
  fields: ['categoria_id', 'titulo', 'autor', 'isbn', 'anio', 'ejemplares'],
  validate(input) {
    return positiveInteger(input.categoria_id)
      && requiredText(input.titulo, 160)
      && requiredText(input.autor, 120)
      && optionalText(input.isbn, 20)
      && optionalInteger(input.anio, 0, 9999)
      && positiveInteger(input.ejemplares);
  }
};
