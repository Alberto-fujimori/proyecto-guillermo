import { startCrudPage } from '../shared/crudPage.js';
import { initializeNavigation } from '../shared/navigation.js';

initializeNavigation('prestamos.html');
startCrudPage({
  endpoint: 'prestamos',
  title: 'Prestamos',
  columns: [
    ['libro', 'Libro'],
    ['lector', 'Lector'],
    ['fecha_prestamo', 'Fecha de prestamo'],
    ['fecha_devolucion', 'Fecha de devolucion'],
    ['estado', 'Estado']
  ],
  fields: [
    {
      key: 'libro_id',
      label: 'Libro',
      type: 'select',
      source: 'libros',
      required: true,
      createOnly: true,
      optionLabel: book => `${book.titulo}${book.autor ? ` — ${book.autor}` : ''}`
    },
    {
      key: 'lector_id',
      label: 'Lector',
      type: 'select',
      source: 'lectores',
      required: true,
      createOnly: true,
      optionLabel: reader => `${reader.nombres} ${reader.apellidos}`
    },
    { key: 'fecha_prestamo', label: 'Fecha de prestamo', type: 'date', required: true },
    { key: 'fecha_devolucion', label: 'Fecha de devolucion', type: 'date' },
    { key: 'estado', label: 'Estado', type: 'select', options: [['activo', 'Activo'], ['devuelto', 'Devuelto']], required: true }
  ]
});
