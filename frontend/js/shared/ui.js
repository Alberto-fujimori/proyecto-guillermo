export function showNotice(message, type = 'danger') {
  const notice = document.querySelector('#notice');
  notice.className = `alert alert-${type}`;
  notice.textContent = message;
  window.clearTimeout(showNotice.timer);
  showNotice.timer = window.setTimeout(() => notice.classList.add('d-none'), 5000);
}
