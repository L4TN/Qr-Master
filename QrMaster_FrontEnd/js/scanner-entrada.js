let qrScanner;

document.addEventListener('DOMContentLoaded', () => {
  const scannerSection = document.getElementById('scanner-section');
  const operationSection = document.getElementById('operation-section');
  const creditForm = document.getElementById('credit-form');
  const extornarBtn = document.getElementById('extornar-btn');
  const guestInfo = document.getElementById('guest-info');
  
  const attendant = JSON.parse(localStorage.getItem('attendantData'));
  
  if (!attendant || attendant.cargo !== CONFIG.ROLES.ENTRY_ATTENDANT) {
    window.location.href = 'index.html';
    return;
  }

  initScanner();

  function initScanner() {
    qrScanner = new Html5QrcodeScanner('qr-reader', {
      fps: 10,
      qrbox: 250
    }, false);
    
    qrScanner.render(onScanSuccess);
  }

  async function onScanSuccess(decodedText) {
    if (!QRGenerator.validate(decodedText)) {
      alert('QR Code inválido!');
      return;
    }

    const [phone, guuid] = decodedText.split('-');
    const guestId = `${phone}-${guuid}`;
    
    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/qrcode?id=${guestId}`);
      const guestData = await response.json();
      
      showOperationUI(guestData, guestId);
    } catch (error) {
      console.error('Erro ao buscar convidado:', error);
    }
  }

  function showOperationUI(guestData, guestId) {
    scannerSection.classList.add('hidden');
    operationSection.classList.remove('hidden');
    
    guestInfo.innerHTML = `
      <h3>Convidado: ${guestData.telefone}</h3>
      <p>Saldo: ${formatCurrency(guestData.saldo)}</p>
    `;
    
    setupHandlers(guestId);
  }

  function setupHandlers(guestId) {
    creditForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const value = parseFloat(document.getElementById('credit-value').value);
      
      try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/creditar`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            qrcode_id: guestId,
            valor: value,
            atendente_id: attendant.Id
          })
        });
        
        const result = await response.json();
        alert(`Crédito adicionado! Novo saldo: ${formatCurrency(result.novo_saldo)}`);
      } catch (error) {
        console.error('Erro ao creditar:', error);
      }
    });

    extornarBtn.addEventListener('click', async () => {
      if (confirm('Deseja realmente zerar o saldo deste convidado?')) {
        try {
          const response = await fetch(`${CONFIG.API_BASE_URL}/extornar`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              qrcode_id: guestId,
              atendente_id: attendant.Id
            })
          });
          
          const result = await response.json();
          alert(`Saldo zerado! Valor extornado: ${formatCurrency(result.valor_extornado)}`);
        } catch (error) {
          console.error('Erro ao extornar:', error);
        }
      }
    });
  }
});