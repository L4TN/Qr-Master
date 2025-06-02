import CONFIG from '../../js/config.js';
import ApiService from '../../js/services/api.js';
import SessionService from '../../js/services/session.js';

document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM carregado, iniciando componente de login...');
    
    const phoneInput = document.getElementById('phone-input');
    const loginBtn = document.getElementById('login-btn');
    const errorMsg = document.getElementById('error-message');
    const errorText = document.getElementById('error-text');
    const loadingIndicator = document.getElementById('loading-indicator');

    // Mask phone input
    $(phoneInput).mask('(00) 00000-0000');

    phoneInput.addEventListener('input', () => {
        const phone = phoneInput.value.replace(/\D/g, '');
        const isValid = isValidCellPhone(phone);
        updateButtonState(isValid);
    });

    loginBtn.addEventListener('click', async () => {
        debugger
        const phone = phoneInput.value.replace(/\D/g, '');
        
        if (!isValidCellPhone(phone)) {
            showError('Número de celular inválido');
            return;
        }

        // Development bypass
        const urlParams = new URLSearchParams(window.location.search);
        const isDevMode = urlParams.has('dev');
        
        if (isDevMode && phone === '11999999999') {
            SessionService.setUser({
                Cargo: CONFIG.ROLES.ENTRY_ATTENDANT,
                Nome: 'Atendente de Entrada (Dev)',
                Id: 'DEV-ATENDENTE-ENTRADA'
            });
            window.location.href = '../scanner-entrada/scanner-entrada.component.html';
            return;
        }

        try {
            loadingIndicator.style.display = 'block';
            const userData = await ApiService.getUserByPhone(phone);
            
            if (userData) {
                SessionService.setUser(userData);
                redirectBasedOnRole(userData);
            } else {
                showError('Usuário não encontrado');
            }
        } catch (error) {
            console.error('Login error:', error);
            showError('Erro ao fazer login. Tente novamente.');
        } finally {
            loadingIndicator.style.display = 'none';
        }
    });

    function redirectBasedOnRole(userData) {
        switch(userData.Cargo) {
            case CONFIG.ROLES.GUEST:
                window.location.href = '../convidado/convidado.component.html';
                break;
            case CONFIG.ROLES.ENTRY_ATTENDANT:
                window.location.href = '../scanner-entrada/scanner-entrada.component.html';
                break;
            case CONFIG.ROLES.BOOTH_ATTENDANT:
                window.location.href = '../scanner-barraca/scanner-barraca.component.html';
                break;
            default:
                showError('Função de usuário não reconhecida');
        }
    }

    function isValidCellPhone(phone) {
        if (!phone) return false;
        
        const cleanedPhone = phone.replace(/\D/g, '');
        
        if (cleanedPhone.length !== 11) {
            return false;
        }
        
        return true;
    }

    function showError(message) {
        errorText.textContent = message;
        errorMsg.classList.add('show');
        
        setTimeout(() => {
            errorMsg.classList.remove('show');
        }, 5000);
    }

    function updateButtonState(isValid) {
        loginBtn.disabled = !isValid;
    }
});
