import { startCrudPage } from '../shared/crudPage.js';
import { initializeNavigation } from '../shared/navigation.js';

initializeNavigation('categorias.html');
startCrudPage({
  endpoint: 'categorias',
  title: 'Categorias',
  columns: [['nombre', 'Nombre'], ['descripcion', 'Descripcion']],
  fields: [
    { key: 'nombre', label: 'Nombre', required: true, maxLength: 80 },
    { key: 'descripcion', label: 'Descripcion', maxLength: 255 }
  ]
});
