// scanner-barraca.js - Scanner de QR Code para Barraca

let html5QrCode;
let currentGuestId = null;

document.addEventListener('DOMContentLoaded', () => {
  // 1. Verificação dos dados do atendente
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

  // 2. Modo de desenvolvimento
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.has('dev')) {
    attendant = {
      Id: 'DEV-ATENDENTE-BARRACA-456',
      Telefone: '11888888888',
      Cargo: 'ATENDENTE_BARRACA',
      Produtos: [
        { nome: 'Refrigerante', preco: 5.00 },
        { nome: 'Pastel', preco: 7.00 },
        { nome: 'Bolo', preco: 4.50 },
        { nome: 'Água', preco: 3.00 },
        { nome: 'Salgadinho', preco: 6.50 }
      ],
      Nome: '[MODO DEV] Atendente Barraca'
    };
    
    localStorage.setItem('attendantData', JSON.stringify(attendant));
    window.history.replaceState({}, document.title, window.location.pathname);
    console.warn('Modo desenvolvimento ativo');
  }

  // 3. Verificação de acesso (comentada para desenvolvimento)
  // if (!attendant?.Cargo || attendant.Cargo !== 'ATENDENTE_BARRACA') {
  //   window.location.href = 'index.html';
  //   return;
  // }

  // 4. Atualiza nome do atendente na interface
  updateAttendantInfo(attendant);

  // 5. Carrega produtos e inicia scanner
  loadProducts(attendant?.Produtos || []);
  startScanner();

  // 6. Função principal do scanner
  function startScanner() {
    html5QrCode = new Html5Qrcode("qr-reader");
    
    html5QrCode.start(
      { facingMode: "environment" }, // Configuração da câmera
      { 
        fps: 10,    // 10 frames por segundo (mais estável que 60)
        qrbox: 250  // Tamanho da área de scan
      },
      onScanSuccess,
      onScanError
    ).catch(err => {
      console.error("Erro ao iniciar scanner:", err);
      document.getElementById('scanner-status').innerHTML = 
        '<p style="color: red;">❌ Erro ao acessar câmera. Verifique as permissões.</p>';
    });
  }

  // 7. Função chamada quando QR Code é lido com sucesso
  function onScanSuccess(decodedText, decodedResult) {
    console.log('QR Code lido:', decodedText);
    
    // Para o scanner temporariamente
    html5QrCode.stop();
    
    // Processa o QR Code
    processQRCode(decodedText);
  }

  // 8. Função para erros do scanner (opcional)
  function onScanError(error) {
    // Não faz nada - erros de scan são normais quando não há QR Code
  }

  // 9. Processa o QR Code lido
  async function processQRCode(decodedText) {
    try {
      // Validação básica
      if (!decodedText || decodedText.length < 10) {
        showMessage('QR Code inválido!', 'error');
        restartScanner();
        return;
      }

      // Para desenvolvimento, aceita qualquer QR Code
      const isDevMode = localStorage.getItem('attendantData')?.includes('DEV-ATENDENTE');
      
      if (!isDevMode && typeof QRGenerator !== 'undefined' && !QRGenerator.validate(decodedText)) {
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

      // Busca dados do convidado
      await fetchGuestData(currentGuestId);
      
    } catch (error) {
      console.error('Erro ao processar QR Code:', error);
      showMessage('Erro ao processar QR Code', 'error');
      restartScanner();
    }
  }

  // 10. Busca dados do convidado
  async function fetchGuestData(guestId) {
    try {
      const isDevMode = localStorage.getItem('attendantData')?.includes('DEV-ATENDENTE');
      
      if (isDevMode) {
        // Dados simulados para desenvolvimento
        const mockGuestData = {
          telefone: guestId.split('-')[0],
          saldo: 50.00,
          nome: 'Convidado Teste'
        };
        showGuestInfo(mockGuestData);
        return;
      }

      // Busca real na API
      const response = await fetch(`${CONFIG.API_BASE_URL}/qrcode?id=${guestId}`);
      
      if (!response.ok) {
        throw new Error(`Erro ${response.status}: ${response.statusText}`);
      }
      
      const guestData = await response.json();
      showGuestInfo(guestData);
      
    } catch (error) {
      console.error('Erro ao buscar dados do convidado:', error);
      showMessage('Erro ao verificar convidado. Tente novamente.', 'error');
      restartScanner();
    }
  }

  // 11. Mostra informações do convidado
  function showGuestInfo(guestData) {
    const scannerSection = document.getElementById('scanner-section');
    const operationSection = document.getElementById('operation-section');
    const guestInfo = document.getElementById('guest-info');
    
    // Esconde scanner e mostra operação
    if (scannerSection) scannerSection.classList.add('hidden');
    if (operationSection) operationSection.classList.remove('hidden');
    
    if (guestInfo) {
      guestInfo.innerHTML = `
        <div class="guest-detail">
          <span class="label">📱 Telefone:</span>
          <span class="value">${guestData.telefone}</span>
        </div>
        <div class="guest-detail">
          <span class="label">💰 Saldo:</span>
          <span class="value balance">${formatCurrency(guestData.saldo)}</span>
        </div>
        <button id="new-scan-btn" class="secondary-btn" onclick="resetScanner()">
          🔄 Novo Convidado
        </button>
      `;
    }

    // Ativa botões de compra
    enableProducts(true);
    
    showMessage(`Convidado carregado! Saldo: ${formatCurrency(guestData.saldo)}`, 'success');
  }

  // 12. Atualiza informações do atendente na interface
  function updateAttendantInfo(attendant) {
    const attendantNameElement = document.getElementById('attendant-name');
    if (attendantNameElement && attendant) {
      attendantNameElement.textContent = attendant.Nome || `Atendente ${attendant.Id}`;
    }
  }

  // 13. Carregamento dos Produtos
  function loadProducts(products) {
    const productsContainer = document.getElementById('products-container');
    
    if (!productsContainer) return;
    
    if (!products || products.length === 0) {
      productsContainer.innerHTML = '<p class="no-products">Nenhum produto cadastrado</p>';
      return;
    }

    productsContainer.innerHTML = products.map(product => `
      <div class="product-card" data-product="${product.nome}" data-price="${product.preco}">
        <div class="product-info">
          <h4>${product.nome}</h4>
          <p class="price">${formatCurrency(product.preco)}</p>
        </div>
        <button class="buy-btn" onclick="handlePurchase('${product.nome}', ${product.preco})" disabled>
          Comprar
        </button>
      </div>
    `).join('');
  }

  // 14. Ativa/Desativa botões de compra
  function enableProducts(enable) {
    document.querySelectorAll('.buy-btn').forEach(btn => {
      btn.disabled = !enable;
      btn.classList.toggle('disabled', !enable);
    });
  }
});

// 15. Função para reiniciar scanner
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

// 16. Reset completo para novo convidado
window.resetScanner = function() {
  const scannerSection = document.getElementById('scanner-section');
  const operationSection = document.getElementById('operation-section');
  
  currentGuestId = null;
  enableProducts(false);
  
  if (operationSection) operationSection.classList.add('hidden');
  if (scannerSection) scannerSection.classList.remove('hidden');
  
  // Reinicia o scanner
  restartScanner();
}

// 17. Processamento de Compras
window.handlePurchase = async function(productName, price) {
  if (!currentGuestId) {
    showMessage('Nenhum convidado identificado. Escaneie o QR Code novamente.', 'error');
    return;
  }

  if (!confirm(`Confirmar compra de ${productName} por ${formatCurrency(price)}?`)) {
    return;
  }

  const buyBtn = event.target;
  const originalText = buyBtn.textContent;
  
  try {
    // Feedback visual
    buyBtn.disabled = true;
    buyBtn.textContent = '⏳ Processando...';
    
    const attendant = JSON.parse(localStorage.getItem('attendantData'));
    const isDevMode = attendant?.Id?.includes('DEV-ATENDENTE');
    
    if (isDevMode) {
      // Simula delay da API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const newBalance = Math.max(0, 50.00 - price); // Simula novo saldo
      handlePurchaseSuccess(newBalance, productName);
      return;
    }

    // Requisição real para produção
    const response = await fetch(`${CONFIG.API_BASE_URL}/debitar`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${attendant.Id}`
      },
      body: JSON.stringify({
        qrcode_id: currentGuestId,
        valor: price,
        produto: productName,
        atendente_id: attendant.Id
      })
    });
    
    const result = await response.json();
    
    if (response.ok) {
      handlePurchaseSuccess(result.novo_saldo, productName);
    } else {
      throw new Error(result.erro || 'Erro ao processar compra');
    }
    
  } catch (error) {
    console.error('Erro na compra:', error);
    showMessage(`Falha na compra: ${error.message}`, 'error');
  } finally {
    // Restaura botão
    buyBtn.disabled = false;
    buyBtn.textContent = originalText;
  }
}

// 18. Sucesso na compra
function handlePurchaseSuccess(newBalance, productName) {
  // Atualiza saldo na interface
  updateGuestBalance(newBalance);
  
  showMessage(`✅ ${productName} comprado! Novo saldo: ${formatCurrency(newBalance)}`, 'success');
}

// 19. Atualização do Saldo
function updateGuestBalance(newBalance) {
  const balanceElement = document.querySelector('.balance');
  if (balanceElement) {
    balanceElement.textContent = formatCurrency(newBalance);
    balanceElement.classList.add('updated');
    setTimeout(() => {
      balanceElement.classList.remove('updated');
    }, 1000);
  }
}

// 20. Sistema de mensagens
function showMessage(text, type) {
  // Remove mensagens anteriores
  const existingMsg = document.querySelector('.feedback-message');
  if (existingMsg) {
    existingMsg.remove();
  }

  const messageDiv = document.createElement('div');
  messageDiv.className = `feedback-message ${type}`;
  messageDiv.textContent = text;
  
  document.body.appendChild(messageDiv);
  
  // Remove após 4 segundos
  setTimeout(() => {
    if (messageDiv.parentNode) {
      messageDiv.remove();
    }
  }, 4000);
}

// 21. Função de logout
window.logout = function() {
  if (confirm('Deseja realmente sair?')) {
    localStorage.removeItem('attendantData');
    window.location.href = 'index.html';
  }
}

// 22. Função auxiliar para formatação de moeda
function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
}
