function formatPhone(phone) {
  // Remove all non-digit characters
  return phone.replace(/\D/g, '');
}

function isValidPhone(phone) {
  // Must have DDD (2 digits) + 9 digits (with 9 prefix)
  const cleaned = formatPhone(phone);
  return cleaned.length === 11 && cleaned[2] === '9';
}

function applyPhoneMask(input) {
  // Format: (DD) 9XXXX-XXXX
  let value = input.value.replace(/\D/g, '');
  if (value.length > 0) {
    value = value.replace(/^(\d{2})(\d)/g, '($1) $2');
    if (value.length > 10) {
      value = value.replace(/(\d{5})(\d)/, '$1-$2');
    }
  }
  input.value = value;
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
