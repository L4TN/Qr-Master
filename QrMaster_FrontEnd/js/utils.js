export function formatPhone(phone) {
  return phone.replace(/\D/g, '');
}

export function isValidPhone(phone) {
  const cleaned = formatPhone(phone);
  return cleaned.length === 11 && cleaned[2] === '9';
}

export function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
}

export function formatDate(timestamp) {
  const date = new Date(timestamp);
  return date.toLocaleDateString('pt-BR') + ' ' + date.toLocaleTimeString('pt-BR');
}
