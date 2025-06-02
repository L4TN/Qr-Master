import SessionService from '../../js/services/session.js';
import { v4 as uuidv4 } from 'https://jspm.dev/uuid';

let html5QrCode = null;
let currentGuestId = null;

document.addEventListener('DOMContentLoaded', () => {
  // 1. Authentication verification
  let attendant = SessionService.getUser();
  if (!attendant || SessionService.getUserRole() !== CONFIG.ROLES.ENTRY_ATTENDANT) {
      window.location.href = '../login/login.component.html';
      return;
  }

  // 2. Development bypass (secure)
  const urlParams = new URLSearchParams(window.location.search);
  const isDevMode = urlParams.has('dev') && CONFIG.ENVIRONMENT === 'development';
  
  if (isDevMode) {
    attendant = {
      Id: 'DEV-ATENDENTE-ENTRADA-123',
      Telefone: '11999999999',
      Cargo: CONFIG.ROLES.ENTRY_ATTENDANT, // Using configured constant
      Nome: '[DEV MODE] Entry Attendant',
      Produtos: []
    };
    
    localStorage.setItem('attendantData', JSON.stringify(attendant));
    window.history.replaceState({}, document.title, window.location.pathname);
    console.warn('Development mode active - Simulated entry attendant');
  }

  if (!attendant?.cargo || attendant.cargo !== CONFIG.ROLES.ENTRY_ATTENDANT) {
    console.warn('Unauthorized access - Redirecting to login');
    const loginUrl = `${window.location.origin}/QrMaster_FrontEnd/pages/login/login.component.html`;
    window.location.href = loginUrl;
    return;
  }

  // 4. Scanner initialization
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
      console.error('Scanner initialization error:', error);
      alert('Camera access error. Please check permissions.');
    }
  }

  async function onScanSuccess(decodedText) {
    try {
      // Temporarily stop scanner
      await html5QrCode.stop();
      
      // Basic validation
      if (!decodedText || decodedText.length < 10) {
        showMessage('Invalid QR Code!', 'error');
        restartScanner();
        return;
      }

      const isDevMode = localStorage.getItem('attendantData')?.includes('DEV-ATENDENTE');
      
      if (!isDevMode && !QRGenerator.validate(decodedText)) {
        showMessage('Invalid phone in QR Code!', 'error');
        restartScanner();
        return;
      }

      const phone = decodedText; // QR Code contains only phone
      // Validate phone has area code (2 digits + 8-9 digits)
      if (phone.length < 10 || phone.length > 11) {
        showMessage('Invalid phone! Must include area code.', 'error');
        restartScanner();
        return;
      }
      currentGuestId = `${phone}-${uuidv4()}`;
      
      showMessage('QR Code read! Fetching data...', 'success');
      await fetchGuestData(currentGuestId);
      
    } catch (error) {
      console.error('QR Code processing error:', error);
      showMessage('QR Code processing error', 'error');
      restartScanner();
    }
  }

  function onScanError(error) {
    console.warn('Scanner error:', error);
  }

  function showMessage(text, type) {
    // Existing showMessage implementation
  }

  function restartScanner() {
    // Existing restartScanner implementation
  }

  async function fetchGuestData(guestId) {
    // Existing fetchGuestData implementation
  }

  // Add other necessary functions like logout, resetScanner, etc.
});

// Expose necessary functions to global scope
window.logout = function() {
  if (confirm('Deseja realmente sair?')) {
    SessionService.clear();
    window.location.href = '../login/login.component.html';
  }
};

window.resetScanner = function() {
  // Existing resetScanner implementation
};
