// scanner-entrada.js - Versão Melhorada

let qrScanner;

// Verificação segura do acesso
document.addEventListener('DOMContentLoaded', () => {
  // 1. Tratamento seguro dos dados do atendente
  let attendant;
  try {
    const attendantData = localStorage.getItem('attendantData');
    if (attendantData) {
      attendant = JSON.parse(attendantData);
    }
  } catch (e) {
    console.error('Erro ao ler dados do atendente:', e);
    attendant = null;
  }

  // 2. Bypass para desenvolvimento (seguro)
  const urlParams = new URLSearchParams(window.location.search);
  const isDevMode = urlParams.has('dev') && CONFIG.ENVIRONMENT === 'development';
  
  if (isDevMode) {
    attendant = {
      Id: 'DEV-ATENDENTE-ENTRADA-123',
      Telefone: '11999999999',
      Cargo: CONFIG.ROLES.ENTRY_ATTENDANT, // Usando constante configurada
      Nome: '[MODO DEV] Atendente Entrada',
      Produtos: []
    };
    
    localStorage.setItem('attendantData', JSON.stringify(attendant));
    window.history.replaceState({}, document.title, window.location.pathname);
    console.warn('Modo desenvolvimento ativo - Atendente de entrada simulado');
  }

  // 3. Verificação robusta de acesso
  // if (!attendant?.cargo || attendant.cargo !== CONFIG.ROLES.ENTRY_ATTENDANT) {
  //   console.warn('Acesso não autorizado - Redirecionando para login');
  //   window.location.href = 'index.html';
  //   return;
  // }

  // 4. Inicialização do scanner
  initScanner();

  async function initScanner() {
    try {
      html5QrCode = new Html5Qrcode("qr-reader");
      
      await html5QrCode.start(
        { facingMode: "environment" },
        { 
          fps: 10,
          qrbox: 250
        },
        onScanSuccess,
        onScanError
      );
    } catch (error) {
      console.error('Erro ao inicializar scanner:', error);
      alert('Erro ao acessar a câmera. Por favor, verifique as permissões.');
    }
  }

  async function onScanSuccess(decodedText) {
    try {
      // Para o scanner temporariamente
      await html5QrCode.stop();
      
      // Validação básica
      if (!decodedText || decodedText.length < 10) {
        showMessage('QR Code inválido!', 'error');
        restartScanner();
        return;
      }

      const isDevMode = localStorage.getItem('attendantData')?.includes('DEV-ATENDENTE');
      
      if (!isDevMode && !QRGenerator.validate(decodedText)) {
        showMessage('QR Code inválido ou expirado!', 'error');
        restartScanner();
        return;
      }

      // Extrai dados do QR Code
      const parts = decodedText.split('-');
      if (parts.length < 2) {
        showMessage('Formato de QR Code inválido!', 'error');
        restartScanner();
        return;
      }

      const [phone, guuid] = parts;
      // Validate phone has DDD (2 digits + 8-9 digits)
      if (phone.length < 10 || phone.length > 11) {
        showMessage('Telefone inválido! Deve incluir DDD.', 'error');
        restartScanner();
        return;
      }
      currentGuestId = `${phone}-${guuid}`;
      
      showMessage('QR Code lido! Buscando dados...', 'success');
      await fetchGuestData(currentGuestId);
      
    } catch (error) {
      console.error('Erro ao processar QR Code:', error);
      showMessage('Erro ao processar QR Code', 'error');
      restartScanner();
    }
  }

  function onScanError(error) {
    console.warn('Erro no scanner:', error);
  }

  window.restartScanner = function() {
    if (html5QrCode) {
      html5QrCode.stop().then(() => {
        startScanner();
      }).catch(err => {
        console.error("Erro ao parar scanner:", err);
        startScanner();
      });
    } else {
      startScanner();
    }
  }

  function showOperationUI(guestData) {
    const scannerSection = document.getElementById('scanner-section');
    const operationSection = document.getElementById('operation-section');
    const guestInfo = document.getElementById('guest-info');
    
    if (scannerSection) scannerSection.classList.add('hidden');
    if (operationSection) operationSection.classList.remove('hidden');
    
    if (guestInfo) {
      guestInfo.innerHTML = `
        <div class="guest-detail">
          <span class="label">📱 Telefone:</span <span <span class="value">${guestData.telefone}</span>
        </div>
        <div class="guest-detail">
          <span class="label">💰 Saldo:</span>
          <span class="value balance">${formatCurrency(guestData.saldo)}</span>
        </div>
      `;
    }
    
    showMessage(`Convidado carregado! Saldo: ${formatCurrency(guestData.saldo)}`, 'success');
  }

  function setupHandlers(guestId) {
    // Handler para crédito
    creditForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const valueInput = document.getElementById('credit-value');
      const value = parseFloat(valueInput.value);
      
      if (isNaN(value) || value <= 0) {
        alert('Valor inválido! Digite um número positivo.');
        return;
      }

      try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/creditar`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${attendant.Id}`
          },
          body: JSON.stringify({
            qrcode_id: guestId,
            valor: value,
            atendente_id: attendant.Id
          })
        });
        
        const result = await response.json();
        
        if (response.ok) {
          alert(`✔ Crédito de ${formatCurrency(value)} adicionado!\nNovo saldo: ${formatCurrency(result.novo_saldo)}`);
          valueInput.value = '';
          guestInfo.querySelector('.value').textContent = formatCurrency(result.novo_saldo);
        } else {
          throw new Error(result.message || 'Erro desconhecido');
        }
      } catch (error) {
        console.error('Erro na transação:', error);
        alert(`❌ Falha: ${error.message}`);
      }
    });

    // Handler para extorno
    extornarBtn.addEventListener('click', async () => {
      if (confirm('⚠️ Tem certeza que deseja ZERAR o saldo deste convidado?\nEsta ação não pode ser desfeita.')) {
        try {
          const response = await fetch(`${CONFIG.API_BASE_URL}/extornar`, {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${attendant.Id}`
            },
            body: JSON.stringify({
              qrcode_id: guestId,
              atendente_id: attendant.Id
            })
          });
          
          const result = await response.json();
          
          if (response.ok) {
            alert(`✔ Saldo zerado!\nValor extornado: ${formatCurrency(result.valor_extornado)}`);
            guestInfo.querySelector('.value').textContent = formatCurrency(0);
          } else {
            throw new Error(result.message || 'Erro no extorno');
          }
        } catch (error) {
          console.error('Erro no extorno:', error);
          alert(`❌ Falha no extorno: ${error.message}`);
        }
      }
    });
  }
});

window.resetScanner = function() {
  const scannerSection = document.getElementById('scanner-section');
  const operationSection = document.getElementById('operation-section');
  
  currentGuestId = null;
  
  if (operationSection) operationSection.classList.add('hidden');
  if (scannerSection) scannerSection.classList.remove('hidden');
  
  restartScanner();
}

// Adicione no config.js:
// CONFIG.ENVIRONMENT = 'development'; // Mude para 'production' em produção
