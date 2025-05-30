function formatPhone(phone) {
  return phone.replace(/\D/g, '');
}

function isValidPhone(phone) {
  const cleaned = formatPhone(phone);
  // Must have DDD (2 digits) + 8-9 digits
  return cleaned.length === 10 || cleaned.length === 11;
}

function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
}

function formatDate(timestamp) {
  const date = new Date(timestamp);
  return date.toLocaleDateString('pt-BR') + ' ' + date.toLocaleTimeString('pt-BR');
}
