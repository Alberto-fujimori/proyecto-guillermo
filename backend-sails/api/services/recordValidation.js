function requiredText(value, maxLength) {
  return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= maxLength;
}

function optionalText(value, maxLength) {
  return value == null || value === '' || (typeof value === 'string' && value.trim().length <= maxLength);
}

function positiveInteger(value) {
  return Number.isInteger(Number(value)) && Number(value) > 0;
}

function optionalInteger(value, min, max) {
  return value == null || value === '' || (Number.isInteger(Number(value)) && Number(value) >= min && Number(value) <= max);
}

function optionalEmail(value) {
  return optionalText(value, 120) && (!value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value));
}

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day;
}

function optionalDate(value) {
  return value == null || value === '' || validDate(value);
}

module.exports = {
  requiredText,
  optionalText,
  positiveInteger,
  optionalInteger,
  optionalEmail,
  validDate,
  optionalDate
};
