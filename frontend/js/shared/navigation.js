const pages = [
  ['index.html', 'Panel'],
  ['categorias.html', 'Categorias'],
  ['libros.html', 'Libros'],
  ['lectores.html', 'Lectores'],
  ['prestamos.html', 'Prestamos']
];

export function initializeNavigation(activePage) {
  const navigation = document.querySelector('#navigation');
  navigation.replaceChildren();

  pages.forEach(([href, label]) => {
    const link = document.createElement('a');
    link.className = 'nav-link';
    link.href = href;
    link.textContent = label;
    if (href === activePage) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
    navigation.append(link);
  });
}
