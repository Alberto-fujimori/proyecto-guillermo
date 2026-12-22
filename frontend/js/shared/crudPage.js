import { request } from './api.js';
import { showNotice } from './ui.js';

export function startCrudPage(config) {
  let records = [];
  let editingId = null;
  const formCard = document.querySelector('#form-card');
  const form = document.querySelector('#record-form');

  document.querySelector('#module-title').textContent = config.title;
  document.querySelector('#new-record').addEventListener('click', () => {
    showForm(null).catch(error => showNotice(error.message));
  });
  form.addEventListener('submit', submitForm);
  loadRecords();

  async function loadRecords() {
    try {
      records = await request(`/${config.endpoint}`);
      renderTable();
    } catch (error) {
      records = [];
      renderTable();
      showNotice(error.message);
    }
  }

  function renderTable() {
    const headRow = document.createElement('tr');
    config.columns.forEach(([, label]) => {
      const heading = document.createElement('th');
      heading.scope = 'col';
      heading.textContent = label;
      headRow.append(heading);
    });
    const actionsHeading = document.createElement('th');
    actionsHeading.scope = 'col';
    actionsHeading.textContent = 'Acciones';
    headRow.append(actionsHeading);
    document.querySelector('#table-head').replaceChildren(headRow);

    const body = document.querySelector('#table-body');
    body.replaceChildren();
    records.forEach(record => {
      const row = document.createElement('tr');
      config.columns.forEach(([key]) => {
        const cell = document.createElement('td');
        cell.textContent = displayValue(record[key], key);
        row.append(cell);
      });

      const actions = document.createElement('td');
      actions.className = 'record-actions';
      const edit = document.createElement('button');
      edit.className = 'btn btn-sm btn-outline-primary me-2';
      edit.type = 'button';
      edit.textContent = 'Editar';
      edit.addEventListener('click', () => showForm(record).catch(error => showNotice(error.message)));

      const remove = document.createElement('button');
      remove.className = 'btn btn-sm btn-outline-danger';
      remove.type = 'button';
      remove.textContent = 'Eliminar';
      remove.addEventListener('click', () => deleteRecord(record));
      actions.append(edit, remove);
      row.append(actions);
      body.append(row);
    });

    if (!records.length) {
      const row = document.createElement('tr');
      const cell = document.createElement('td');
      cell.colSpan = config.columns.length + 1;
      cell.className = 'text-center text-secondary py-4';
      cell.textContent = 'No hay registros para mostrar.';
      row.append(cell);
      body.append(row);
    }
  }

  function hideForm() {
    editingId = null;
    formCard.classList.add('d-none');
    form.replaceChildren();
  }

  async function showForm(record) {
    editingId = record ? record.id : null;
    form.replaceChildren();
    document.querySelector('#form-title').textContent = record ? 'Editar registro' : 'Nuevo registro';
    formCard.classList.remove('d-none');

    for (const field of config.fields) {
      if (record && field.createOnly) continue;
      const wrapper = document.createElement('div');
      wrapper.className = 'col-12 col-md-6';
      const label = document.createElement('label');
      label.className = 'form-label';
      label.htmlFor = `field-${field.key}`;
      label.textContent = field.label;
      const input = document.createElement(field.type === 'select' ? 'select' : 'input');
      input.className = field.type === 'select' ? 'form-select' : 'form-control';
      input.id = `field-${field.key}`;
      input.name = field.key;
      if (field.type !== 'select') input.type = field.type || 'text';
      if (field.required) input.required = true;
      if (field.maxLength) input.maxLength = field.maxLength;
      if (field.minLength) input.minLength = field.minLength;
      if (field.pattern) input.pattern = field.pattern;
      if (field.min !== undefined) input.min = field.min;
      if (field.max !== undefined) input.max = field.max;

      if (field.type === 'select') await addOptions(input, field);
      if (record && record[field.key] != null) {
        const value = record[field.key];
        input.value = field.type === 'date' && typeof value === 'string'
          ? value.slice(0, 10)
          : value;
      }
      if (field.key === 'fecha_prestamo' && !record) input.value = new Date().toISOString().slice(0, 10);
      if (field.key === 'estado' && !record) input.value = 'activo';
      wrapper.append(label, input);
      form.append(wrapper);
    }

    const buttons = document.createElement('div');
    buttons.className = 'col-12 d-flex gap-2';
    const save = document.createElement('button');
    save.className = 'btn btn-primary';
    save.type = 'submit';
    save.textContent = record ? 'Guardar cambios' : 'Registrar';
    const cancel = document.createElement('button');
    cancel.className = 'btn btn-outline-secondary';
    cancel.type = 'button';
    cancel.textContent = 'Cancelar';
    cancel.addEventListener('click', hideForm);
    buttons.append(save, cancel);
    form.append(buttons);
  }

  async function addOptions(select, field) {
    const options = field.source
      ? await request(`/${field.source}`)
      : field.options.map(([value, label]) => ({ id: value, label }));
    const emptyOption = document.createElement('option');
    emptyOption.value = '';
    emptyOption.textContent = 'Seleccione...';
    select.append(emptyOption);
    options.forEach(option => {
      const element = document.createElement('option');
      element.value = option.id;
      element.textContent = field.optionLabel ? field.optionLabel(option) : option.label;
      select.append(element);
    });
  }

  async function submitForm(event) {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const payload = {};
    new FormData(form).forEach((value, key) => {
      const field = config.fields.find(item => item.key === key);
      const numeric = field && (field.type === 'number' || (field.type === 'select' && field.source));
      payload[key] = value === '' ? null : (numeric ? Number(value) : value);
    });
    if (config.endpoint === 'prestamos' && payload.estado === 'devuelto' && !payload.fecha_devolucion) {
      showNotice('Indique la fecha de devolucion para cerrar el prestamo.', 'warning');
      return;
    }

    try {
      const path = `/${config.endpoint}${editingId ? `/${editingId}` : ''}`;
      await request(path, {
        method: editingId ? 'PUT' : 'POST',
        body: JSON.stringify(payload)
      });
      showNotice(editingId ? 'Registro actualizado.' : 'Registro creado.', 'success');
      hideForm();
      await loadRecords();
    } catch (error) {
      showNotice(error.message);
    }
  }

  async function deleteRecord(record) {
    if (!window.confirm('Esta seguro de que desea eliminar este registro?')) return;
    try {
      await request(`/${config.endpoint}/${record.id}`, { method: 'DELETE' });
      showNotice('Registro eliminado.', 'success');
      await loadRecords();
    } catch (error) {
      showNotice(error.message);
    }
  }

  function displayValue(value, key) {
    if (value == null) return '—';
    if (key.startsWith('fecha_') && typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
      return value.slice(0, 10);
    }
    return value;
  }
}
