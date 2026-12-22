import { startCrudPage } from '../shared/crudPage.js';
import { initializeNavigation } from '../shared/navigation.js';

initializeNavigation('lectores.html');
startCrudPage({
  endpoint: 'lectores',
  title: 'Lectores',
  columns: [
    ['nombres', 'Nombres'],
    ['apellidos', 'Apellidos'],
    ['dni', 'DNI'],
    ['correo', 'Correo'],
    ['telefono', 'Telefono']
  ],
  fields: [
    { key: 'nombres', label: 'Nombres', required: true, maxLength: 100 },
    { key: 'apellidos', label: 'Apellidos', required: true, maxLength: 100 },
    { key: 'dni', label: 'DNI', required: true, pattern: '\\d{8}', minLength: 8, maxLength: 8 },
    { key: 'correo', label: 'Correo', type: 'email', maxLength: 120 },
    { key: 'telefono', label: 'Telefono', maxLength: 20 }
  ]
});
