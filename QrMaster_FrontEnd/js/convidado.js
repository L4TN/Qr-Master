document.addEventListener('DOMContentLoaded', () => {
  const guestData = JSON.parse(localStorage.getItem('guestData'));
  const qrCodeDiv = document.getElementById('qr-code');
  const balanceDiv = document.getElementById('balance');
  const refreshBtn = document.getElementById('refresh-btn');
  const transactionsList = document.getElementById('transactions-list');

  if (!guestData) {
    window.location.href = 'index.html';
    return;
  }

  initGuestScreen();

  function initGuestScreen() {
    new QRGenerator('qr-code').generate(guestData.qr_code);
    updateBalance();
    
    refreshBtn.addEventListener('click', updateBalance);
  }

  async function updateBalance() {
    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/saldo?id=${guestData.id}`);
      const data = await response.json();
      
      balanceDiv.textContent = formatCurrency(data.saldo);
      renderTransactions(data.transacoes);
    } catch (error) {
      console.error('Erro ao atualizar dados:', error);
    }
  }

  function renderTransactions(transactions) {
    transactionsList.innerHTML = transactions.map(t => `
      <li>
        <span class="date">${formatDate(t.Dt_Transacao)}</span>
        <span class="product">${t.Produto}</span>
        <span class="${t.Tipo_Operacao}">${formatValue(t.Valor_Transacao, t.Tipo_Operacao)}</span>
      </li>
    `).join('');
  }

  function formatValue(value, type) {
    return type === 'debito' 
      ? `- ${formatCurrency(Math.abs(value))}` 
      : `+ ${formatCurrency(value)}`;
  }
});