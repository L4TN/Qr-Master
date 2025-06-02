import CONFIG from '../../js/config.js';
import SessionService from '../../js/services/session.js';
import ApiService from '../../js/services/api.js';

let html5QrCode;
let currentGuestId = null;

document.addEventListener('DOMContentLoaded', () => {
  // 1. Authentication verification
  let attendant = SessionService.getUser();
  if (!attendant || SessionService.getUserRole() !== CONFIG.ROLES.BOOTH_ATTENDANT) {
      window.location.href = '../login/login.component.html';
      return;
  }

  // 2. Development mode
  const urlParams = new URLSearchParams(window.location.search);
  const isDevMode = urlParams.has('dev');
  
  if (isDevMode) {
    attendant = {
      Id: 'DEV-ATENDENTE-BARRACA-456',
      Telefone: '11888888888',
      Cargo: CONFIG.ROLES.BOOTH_ATTENDANT,
      Produtos: [
        { nome: 'Refrigerante', preco: 5.00 },
        { nome: 'Pastel', preco: 7.00 },
        { nome: 'Bolo', preco: 4.50 },
        { nome: 'Água', preco: 3.00 },
        { nome: 'Salgadinho', preco: 6.50 }
      ],
      Nome: '[DEV MODE] Booth Attendant'
    };
    
    localStorage.setItem('attendantData', JSON.stringify(attendant));
  }

  // Update attendant info
  updateAttendantInfo(attendant);

  // Load products and start scanner
  loadProducts(attendant?.Produtos || []);
  initScanner();
});

function initScanner() {
  try {
    html5QrCode = new Html5Qrcode("qr-reader");
    
    Html5Qrcode.getCameras().then(devices => {
      if (devices && devices.length) {
        const cameraId = devices[0].id;
        html5QrCode.start(
          cameraId, 
          { 
            fps: 10,
            qrbox: 250
          },
          onScanSuccess,
          onScanError
        );
      } else {
        console.error('No cameras found');
        showMessage('Nenhuma câmera encontrada', 'error');
      }
    }).catch(err => {
      console.error('Error getting cameras:', err);
      showMessage('Erro ao acessar câmeras', 'error');
    });
  } catch (error) {
    console.error('Scanner initialization error:', error);
    showMessage('Erro ao iniciar scanner', 'error');
  }
}

function onScanSuccess(decodedText) {
  console.log('QR Code scanned:', decodedText);
  // Rest of the existing scan success logic
}

function onScanError(error) {
  console.warn('Scanner error:', error);
}

// Rest of the existing functions remain the same...

function showMessage(text, type) {
  const existingMsg = document.querySelector('.feedback-message');
  if (existingMsg) {
    existingMsg.remove();
  }

  const messageDiv = document.createElement('div');
  messageDiv.className = `feedback-message ${type}`;
  messageDiv.textContent = text;
  
  document.body.appendChild(messageDiv);
  
  setTimeout(() => {
    if (messageDiv.parentNode) {
      messageDiv.remove();
    }
  }, 4000);
}

// Expose necessary functions to global scope
window.logout = function() {
  if (confirm('Deseja realmente sair?')) {
    SessionService.clear();
    window.location.href = '../login/login.component.html';
  }
};

window.restartScanner = function() {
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
};
