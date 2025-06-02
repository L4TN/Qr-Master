import CONFIG from '../../js/config.js';
import SessionService from '../../js/services/session.js';
import { v4 as uuidv4 } from 'https://jspm.dev/uuid';

let html5QrCode = null;
let currentGuestId = null;
let currentGuestData = null;

document.addEventListener('DOMContentLoaded', () => {
  // 1. Authentication verification
  let attendant = SessionService.getUser();
  if (!attendant || SessionService.getUserRole() !== CONFIG.ROLES.ENTRY_ATTENDANT) {
      window.location.href = '../login/login.component.html';
      return;
  }

  // 2. Development bypass (secure) - FIXED
  const urlParams = new URLSearchParams(window.location.search);
  let isDevMode = urlParams.has('dev') && CONFIG.ENVIRONMENT === 'development';
  
  debugger

  // Remove the problematic debugger and assignment
  if (isDevMode) {
    attendant = {
      Id: 'DEV-ATENDENTE-ENTRADA-123',
      Telefone: '11999999999',
      Cargo: CONFIG.ROLES.ENTRY_ATTENDANT,
      Nome: '[DEV MODE] Entry Attendant',
      Produtos: []
    };
    
    localStorage.setItem('attendantData', JSON.stringify(attendant));
    window.history.replaceState({}, document.title, window.location.pathname);
    console.warn('Development mode active - Simulated entry attendant');
  }

  // 3. Final authorization check
  if (!attendant?.Cargo || attendant.Cargo !== CONFIG.ROLES.ENTRY_ATTENDANT) {
    console.warn('Unauthorized access - Redirecting to login');
    const loginUrl = `${window.location.origin}/QrMaster_FrontEnd/pages/login/login.component.html`;
    window.location.href = loginUrl;
    return;
  }

  // 4. Display attendant info
  const attendantNameEl = document.getElementById('attendant-name');
  if (attendantNameEl) {
    attendantNameEl.textContent = attendant.Nome || 'Atendente';
  }

  // 5. Scanner initialization
  initScanner();

  async function initScanner() {
    try {
      // Clear any existing scanner
      if (html5QrCode) {
        await html5QrCode.stop();
      }

      html5QrCode = new Html5Qrcode("qr-reader");
      
      await html5QrCode.start(
        { facingMode: "environment" },
        { 
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0
        },
        onScanSuccess,
        onScanError
      );

      updateScannerStatus('🎯 Posicione o QR Code na área de leitura');
    } catch (error) {
      console.error('Scanner initialization error:', error);
      updateScannerStatus('❌ Erro ao inicializar câmera');
      showMessage('Erro ao acessar a câmera. Verifique as permissões.', 'error');
    }
  }

  async function onScanSuccess(decodedText) {
    try {
      // Temporarily stop scanner to prevent multiple scans
      await html5QrCode.stop();
      updateScannerStatus('⏳ Processando...');
      
      // Basic validation
      if (!decodedText || decodedText.trim().length < 10) {
        showMessage('QR Code inválido!', 'error');
        restartScanner();
        return;
      }

      const phone = decodedText.trim();
      
      // Validate phone format (Brazilian format: DDD + number)
      if (!isValidPhone(phone)) {
        showMessage('Telefone inválido no QR Code! Deve incluir DDD.', 'error');
        restartScanner();
        return;
      }

      // Check if in dev mode for validation bypass
      const isCurrentlyInDevMode = localStorage.getItem('attendantData')?.includes('DEV-ATENDENTE');
      
      // In production, validate QR code authenticity (implement as needed)
      if (!isCurrentlyInDevMode && !validateQRCode(phone)) {
        showMessage('QR Code não autêntico!', 'error');
        restartScanner();
        return;
      }

      currentGuestId = `${phone}-${uuidv4()}`;
      
      showMessage('QR Code lido! Buscando dados...', 'success');
      await fetchGuestData(phone);
      
    } catch (error) {
      console.error('QR Code processing error:', error);
      showMessage('Erro ao processar QR Code', 'error');
      restartScanner();
    }
  }

  function onScanError(error) {
    // Suppress frequent scanning errors to avoid console spam
    if (!error.includes('No MultiFormat Readers')) {
      console.warn('Scanner error:', error);
    }
  }

  function isValidPhone(phone) {
    // Brazilian phone validation: 10-11 digits (DDD + number)
    const phoneRegex = /^[1-9]{2}[9]?[0-9]{8}$/;
    return phoneRegex.test(phone);
  }

  function validateQRCode(phone) {
    // Placeholder for QR code authenticity validation
    // In a real implementation, this would verify cryptographic signatures
    // or check against a database of valid codes
    return true;
  }

  async function fetchGuestData(phone) {
    try {
      // Show loading state
      showOperationSection();
      displayGuestInfo({ loading: true });

      // Simulate API call - replace with actual endpoint
      const response = await fetch(`${CONFIG.API_BASE_URL}/guests/${phone}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${SessionService.getToken()}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const guestData = await response.json();
      currentGuestData = guestData;
      
      displayGuestInfo(guestData);
      showMessage('Dados do convidado carregados!', 'success');

    } catch (error) {
      console.error('Error fetching guest data:', error);
      
      // In dev mode, show mock data
      if (localStorage.getItem('attendantData')?.includes('DEV-ATENDENTE')) {
        const mockGuestData = {
          id: currentGuestId,
          phone: phone,
          name: 'João Silva (DEV)',
          email: 'joao@example.com',
          currentBalance: 25.50,
          status: 'active'
        };
        currentGuestData = mockGuestData;
        displayGuestInfo(mockGuestData);
        showMessage('Dados simulados carregados (DEV MODE)', 'info');
      } else {
        showMessage('Erro ao buscar dados do convidado', 'error');
        restartScanner();
      }
    }
  }

  function showOperationSection() {
    document.getElementById('scanner-section').classList.add('hidden');
    document.getElementById('operation-section').classList.remove('hidden');
  }

  function displayGuestInfo(guestData) {
    const guestInfoEl = document.getElementById('guest-info');
    
    if (guestData.loading) {
      guestInfoEl.innerHTML = '<p>⏳ Carregando dados do convidado...</p>';
      return;
    }

    guestInfoEl.innerHTML = `
      <div class="guest-details">
        <p><strong>📱 Telefone:</strong> ${guestData.phone}</p>
        <p><strong>👤 Nome:</strong> ${guestData.name}</p>
        <p><strong>📧 Email:</strong> ${guestData.email}</p>
        <p><strong>💰 Saldo Atual:</strong> R$ ${guestData.currentBalance?.toFixed(2) || '0,00'}</p>
        <p><strong>📊 Status:</strong> <span class="status-${guestData.status}">${getStatusText(guestData.status)}</span></p>
      </div>
    `;
  }

  function getStatusText(status) {
    const statusMap = {
      'active': '✅ Ativo',
      'blocked': '🚫 Bloqueado',
      'pending': '⏳ Pendente'
    };
    return statusMap[status] || status;
  }

  function updateScannerStatus(message) {
    const statusEl = document.getElementById('scanner-status');
    if (statusEl) {
      statusEl.innerHTML = `<p>${message}</p>`;
    }
  }

  function showMessage(text, type) {
    const existingMsg = document.querySelector('.feedback-message');
    if (existingMsg) {
      existingMsg.remove();
    }

    const messageDiv = document.createElement('div');
    messageDiv.className = `feedback-message ${type}`;
    messageDiv.innerHTML = `
      <span class="message-icon">${getMessageIcon(type)}</span>
      <span class="message-text">${text}</span>
    `;
    
    document.body.appendChild(messageDiv);
    
    setTimeout(() => {
      if (messageDiv.parentNode) {
        messageDiv.remove();
      }
    }, 4000);
  }

  function getMessageIcon(type) {
    const icons = {
      'success': '✅',
      'error': '❌',
      'info': 'ℹ️',
      'warning': '⚠️'
    };
    return icons[type] || 'ℹ️';
  }

  function restartScanner() {
    // Hide operation section and show scanner
    document.getElementById('operation-section').classList.add('hidden');
    document.getElementById('scanner-section').classList.remove('hidden');
    
    // Reset current guest data
    currentGuestId = null;
    currentGuestData = null;
    
    // Restart scanner
    setTimeout(() => {
      if (html5QrCode) {
        html5QrCode.stop().then(() => {
          initScanner();
        }).catch(err => {
          console.error("Error stopping scanner:", err);
          initScanner();
        });
      } else {
        initScanner();
      }
    }, 500);
  }

  // Credit form handling
  document.getElementById('credit-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const creditValue = parseFloat(document.getElementById('credit-value').value);
    
    if (!creditValue || creditValue <= 0) {
      showMessage('Valor inválido!', 'error');
      return;
    }

    try {
      await addCredit(currentGuestData.phone, creditValue);
      showMessage(`Crédito de R$ ${creditValue.toFixed(2)} adicionado com sucesso!`, 'success');
      
      // Update displayed balance
      if (currentGuestData) {
        currentGuestData.currentBalance += creditValue;
        displayGuestInfo(currentGuestData);
      }
      
      // Clear form
      document.getElementById('credit-value').value = '';
      
    } catch (error) {
      console.error('Credit addition error:', error);
      showMessage('Erro ao adicionar crédito', 'error');
    }
  });

  // Extorno button handling
  document.getElementById('extornar-btn').addEventListener('click', async () => {
    if (!currentGuestData || !currentGuestData.currentBalance) {
      showMessage('Nenhum saldo disponível para extorno', 'warning');
      return;
    }

    if (confirm(`Confirma o extorno de R$ ${currentGuestData.currentBalance.toFixed(2)}?`)) {
      try {
        await refundBalance(currentGuestData.phone);
        showMessage('Saldo extornado com sucesso!', 'success');
        
        // Update displayed balance
        currentGuestData.currentBalance = 0;
        displayGuestInfo(currentGuestData);
        
      } catch (error) {
        console.error('Refund error:', error);
        showMessage('Erro ao extornar saldo', 'error');
      }
    }
  });

  async function addCredit(phone, amount) {
    // Simulate API call
    const response = await fetch(`${CONFIG.API_BASE_URL}/guests/${phone}/credit`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${SessionService.getToken()}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount: amount,
        attendantId: attendant.Id
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  async function refundBalance(phone) {
    // Simulate API call
    const response = await fetch(`${CONFIG.API_BASE_URL}/guests/${phone}/refund`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${SessionService.getToken()}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        attendantId: attendant.Id
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  // Cleanup on page unload
  window.addEventListener('beforeunload', () => {
    if (html5QrCode) {
      html5QrCode.stop().catch(console.error);
    }
  });

  // Expose necessary functions to global scope
  window.logout = function() {
    if (confirm('Deseja realmente sair?')) {
      if (html5QrCode) {
        html5QrCode.stop().catch(console.error);
      }
      SessionService.clear();
      window.location.href = '../login/login.component.html';
    }
  };

  window.resetScanner = function() {
    restartScanner();
  };
});