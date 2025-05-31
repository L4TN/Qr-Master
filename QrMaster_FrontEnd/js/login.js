document.addEventListener('DOMContentLoaded', () => {
  const phoneInput = document.getElementById('phone-input');
  const loginBtn = document.getElementById('login-btn');
  const qrScannerBtn = document.getElementById('qr-scanner-btn');
  const errorMsg = document.getElementById('error-message');
  const loadingIndicator = document.getElementById('loading-indicator');

  // Configuração inicial
  phoneInput.focus();
  loginBtn.classList.add('btn-login');

  // Apply mask on input
  phoneInput.addEventListener('input', () => {
    applyPhoneMask(phoneInput);
  });

  // Validate on blur
  phoneInput.addEventListener('blur', () => {
    if (phoneInput.value && !isValidPhone(phoneInput.value)) {
      showError('Formato inválido. Use (DD) 9XXXX-XXXX');
    }
  });

  function showLoading(show) {
    loginBtn.disabled = show;
    loadingIndicator.style.display = show ? 'block' : 'none';
    loginBtn.style.display = show ? 'none' : 'block';
  }

  function showError(message) {
    errorMsg.textContent = message;
    errorMsg.style.display = 'block';
    setTimeout(() => {
      errorMsg.style.opacity = '0';
      setTimeout(() => {
        errorMsg.style.display = 'none';
        errorMsg.style.opacity = '1';
      }, 300);
    }, 5000);
  }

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
