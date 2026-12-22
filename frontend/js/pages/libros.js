import { startCrudPage } from '../shared/crudPage.js';
import { initializeNavigation } from '../shared/navigation.js';

initializeNavigation('libros.html');
startCrudPage({
  endpoint: 'libros',
  title: 'Libros',
  columns: [
    ['titulo', 'Titulo'],
    ['autor', 'Autor'],
    ['categoria', 'Categoria'],
    ['isbn', 'ISBN'],
    ['disponibles', 'Disponibles'],
    ['ejemplares', 'Ejemplares']
  ],
  fields: [
    { key: 'categoria_id', label: 'Categoria', type: 'select', source: 'categorias', required: true, optionLabel: category => category.nombre },
    { key: 'titulo', label: 'Titulo', required: true, maxLength: 160 },
    { key: 'autor', label: 'Autor', required: true, maxLength: 120 },
    { key: 'isbn', label: 'ISBN', maxLength: 20 },
    { key: 'anio', label: 'Ano de publicacion', type: 'number', min: 0, max: 9999 },
    { key: 'ejemplares', label: 'Ejemplares', type: 'number', min: 1, required: true }
  ]
});
