import { request } from '../shared/api.js';
import { initializeNavigation } from '../shared/navigation.js';
import { showNotice } from '../shared/ui.js';

initializeNavigation('index.html');

const indicators = [
  ['total_libros', 'Libros'],
  ['total_lectores', 'Lectores'],
  ['total_categorias', 'Categorias'],
  ['prestamos_activos', 'Prestamos activos']
];

try {
  const summary = await request('/dashboard');
  document.querySelector('#indicators').replaceChildren(...indicators.map(([key, label]) => {
    const column = document.createElement('div');
    column.className = 'col-12 col-sm-6 col-xl-3';
    const card = document.createElement('div');
    card.className = 'card indicator border-0 shadow-sm';
    const body = document.createElement('div');
    body.className = 'card-body';
    const caption = document.createElement('div');
    caption.className = 'text-secondary';
    caption.textContent = label;
    const count = document.createElement('div');
    count.className = 'indicator-value mt-2';
    count.textContent = summary[key];
    body.append(caption, count);
    card.append(body);
    column.append(card);
    return column;
  }));
} catch (error) {
  showNotice(error.message);
}
