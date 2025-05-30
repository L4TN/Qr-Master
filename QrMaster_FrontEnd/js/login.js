document.addEventListener('DOMContentLoaded', () => {
  const phoneInput = document.getElementById('phone-input');
  const loginBtn = document.getElementById('login-btn');
  const qrScannerBtn = document.getElementById('qr-scanner-btn');
  const errorMsg = document.getElementById('error-message');

  loginBtn.addEventListener('click', handleLogin);

  async function handleLogin() {
    const phone = formatPhone(phoneInput.value);
    
    if (!isValidPhone(phone)) {
      showError('Telefone inválido. Digite 8-11 dígitos.');
      return;
    }

    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/usuario?telefone=${phone}`);
      const userData = await response.json();

      if (userData.tipo === CONFIG.ROLES.GUEST) {
        localStorage.setItem('guestData', JSON.stringify(userData));
        window.location.href = 'convidado.html';
      } else {
        localStorage.setItem('attendantData', JSON.stringify(userData));
        redirectAttendant(userData.cargo);
      }
    } catch (error) {
      showError('Erro ao conectar com o servidor.');
    }
  }

  function redirectAttendant(role) {
    const page = role === CONFIG.ROLES.ENTRY_ATTENDANT 
      ? 'scanner-entrada.html' 
      : 'scanner-barraca.html';
    window.location.href = page;
  }

  function showError(message) {
    errorMsg.textContent = message;
    errorMsg.style.display = 'block';
  }
});