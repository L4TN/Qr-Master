import { CONFIG } from '../../js/config.js';
import { SessionService } from '../../js/services/session.js';
import { v4 as uuidv4 } from 'https://jspm.dev/uuid';

let html5QrCode = null;
let currentGuestId = null;
let currentGuestData = null;

document.addEventListener('DOMContentLoaded', () => {
  // 1. Get current user from SessionService
  let attendant = SessionService.getUser();
  
  // 2. Check if user is logged in
  if (!attendant) {
    console.warn('No user logged in - Redirecting to login');
    const loginUrl = `${window.location.origin}/QrMaster_FrontEnd/pages/login/login.component.html`;
    window.location.href = loginUrl;
    return;
  }

  // 3. Final authorization check - using 'tipo' field from SessionService
  // if (!attendant?.tipo || attendant.tipo !== CONFIG.ROLES.ENTRY_ATTENDANT) {
  //   console.warn('Unauthorized access - Redirecting to login');
  //   const loginUrl = `${window.location.origin}/QrMaster_FrontEnd/pages/login/login.component.html`;
  //   window.location.href = loginUrl;
  //   return;
  // }

  // 4. Display attendant info - using 'telefone' as identifier since there's no nome field
  const attendantNameEl = document.getElementById('attendant-name');
  if (attendantNameEl) {
    attendantNameEl.textContent = attendant.nome + " - " + attendant.cargo + " - " + attendant.atendente_id;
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
          qrbox: { width: 240, height: 150 },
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

      // Check if in dev mode for validation bypass - using SessionService
      const currentUser = SessionService.getUser();
      const isCurrentlyInDevMode = currentUser?.telefone?.includes('DEV') || 
                                  currentUser?.tipo === 'DEV' ||
                                  currentUser?.Tipo_Qrcode === 'dev';
      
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
      const response = await fetch(`${CONFIG.API.BASE_URL}/guests/${phone}`, {
        method: 'GET',
        headers: {
          'x-api-key': CONFIG.API.API_KEY,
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
      
      // In dev mode, show mock data - using SessionService
      const currentUser = SessionService.getUser();
      const isDevMode = currentUser?.telefone?.includes('DEV') || 
                       currentUser?.tipo === 'DEV' ||
                       currentUser?.Tipo_Qrcode === 'dev';
      
      if (isDevMode) {
        const mockGuestData = {
          id: currentGuestId,
          telefone: phone,
          tipo: 'CONVIDADO',
          Tipo_Qrcode: 'dinamico',
          saldo: 25.50,
          exista: 'sim',
          historico: []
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
        <p><strong>📱 Telefone:</strong> ${guestData.telefone}</p>
        <p><strong>👤 Tipo:</strong> ${guestData.tipo}</p>
        <p><strong>🎫 Tipo QR Code:</strong> ${guestData.Tipo_Qrcode}</p>
        <p><strong>💰 Saldo Atual:</strong> R$ ${guestData.saldo?.toFixed(2) || '0,00'}</p>
        <p><strong>📊 Status:</strong> <span class="status-${guestData.exista}">${getStatusText(guestData.exista)}</span></p>
      </div>
    `;
  }

  function getStatusText(exista) {
    const statusMap = {
      'sim': '✅ Ativo',
      'nao': '🚫 Inativo',
      'bloqueado': '🚫 Bloqueado'
    };
    return statusMap[exista] || exista;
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
      await addCredit(currentGuestData.telefone, creditValue);
      showMessage(`Crédito de R$ ${creditValue.toFixed(2)} adicionado com sucesso!`, 'success');
      
      // Update displayed balance
      if (currentGuestData) {
        currentGuestData.saldo += creditValue;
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
    if (!currentGuestData || !currentGuestData.saldo) {
      showMessage('Nenhum saldo disponível para extorno', 'warning');
      return;
    }

    if (confirm(`Confirma o extorno de R$ ${currentGuestData.saldo.toFixed(2)}?`)) {
      try {
        await refundBalance(currentGuestData.telefone);
        showMessage('Saldo extornado com sucesso!', 'success');
        
        // Update displayed balance
        currentGuestData.saldo = 0;
        displayGuestInfo(currentGuestData);
        
      } catch (error) {
        console.error('Refund error:', error);
        showMessage('Erro ao extornar saldo', 'error');
      }
    }
  });

  async function addCredit(phone, amount) {
    // Simulate API call
    const response = await fetch(`${CONFIG.API.BASE_URL}/guests/${phone}/credit`, {
      method: 'POST',
      headers: {
        'x-api-key': CONFIG.API.API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount: amount,
        attendantId: attendant.telefone // Using 'telefone' as identifier
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  async function refundBalance(phone) {
    // Simulate API call
    const response = await fetch(`${CONFIG.API.BASE_URL}/guests/${phone}/refund`, {
      method: 'POST',
      headers: {
        'x-api-key': CONFIG.API.API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        attendantId: attendant.telefone // Using 'telefone' as identifier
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