import { CONFIG } from '../../js/config.js';
import { ApiService } from '../../js/services/api.js';
import { SessionService } from '../../js/services/session.js';

document.addEventListener('DOMContentLoaded', () => {
    // Clean localStorage userData
    localStorage.removeItem('currentUser');
    SessionService.clear(); // Additional method to ensure complete session clearing

    console.log('DOM carregado, iniciando componente de login...');
    const qrScannerBtn = document.getElementById('qr-scanner-btn');
    const phoneInput = document.getElementById('phone-input');
    const loginBtn = document.getElementById('login-btn');
    const errorMsg = document.getElementById('error-message');
    const errorText = document.getElementById('error-text');
    const loadingIndicator = document.getElementById('loading-indicator');

    // Ativa o foco no input
    phoneInput.focus();
    
    // Aplica máscara usando jQuery Mask Plugin - específica para celular
    $('#phone-input').mask('(00) 90000-0000', {
        placeholder: '(11) 99999-9999'
    });

    qrScannerBtn.addEventListener('click', () => {
        // Set user data with specified properties
        const userData = {
            Tipo_Qrcode: "",
            exista: "nao",
            historico: [],
            saldo: 0,
            telefone: "",
            tipo: "NAO-IDENTIFICADO"
        };
        
        SessionService.setUser(userData);
        window.location.href = '../scanner/scanner.component.html';
    });

    function showError(message) {
        errorText.textContent = message;
        errorMsg.style.display = 'flex';
        errorMsg.classList.add('show');
        
        // Remove a mensagem após 5 segundos
        setTimeout(() => {
            hideError();
        }, 5000);
    }

    function hideError() {
        errorMsg.classList.remove('show');
        setTimeout(() => {
            errorMsg.style.display = 'none';
        }, 300); // Espera a transição terminar
    }

    function isValidCellPhone(phone) {
        // Remove todos os caracteres não numéricos
        const cleanedPhone = phone.replace(/\D/g, '');
        
        // Verifica se tem 11 dígitos (2 dígitos DDD + 9 dígitos celular)
        if (cleanedPhone.length !== 11) {
            return false;
        }
        
        // Extrai DDD e número
        const ddd = cleanedPhone.substring(0, 2);
        const cellNumber = cleanedPhone.substring(2);
        
        // Lista de DDDs válidos no Brasil
        const validDDDs = [
            '11', '12', '13', '14', '15', '16', '17', '18', '19', // SP
            '21', '22', '24', // RJ
            '27', '28', // ES
            '31', '32', '33', '34', '35', '37', '38', // MG
            '41', '42', '43', '44', '45', '46', // PR
            '47', '48', '49', // SC
            '51', '53', '54', '55', // RS
            '61', // DF
            '62', '64', // GO
            '63', // TO
            '65', '66', // MT
            '67', // MS
            '68', // AC
            '69', // RO
            '71', '73', '74', '75', '77', // BA
            '79', // SE
            '81', '87', // PE
            '82', // AL
            '83', // PB
            '84', // RN
            '85', '88', // CE
            '86', '89', // PI
            '91', '93', '94', // PA
            '92', '97', // AM
            '95', // RR
            '96', // AP
            '98', '99'  // MA
        ];
        
        // Verifica se o DDD é válido
        if (!validDDDs.includes(ddd)) {
            return false;
        }
        
        // Verifica se é um número de celular (deve começar com 9)
        if (!cellNumber.startsWith('9')) {
            return false;
        }
        
        // Verifica se o número tem 9 dígitos
        if (cellNumber.length !== 9) {
            return false;
        }
        
        // Verifica padrões inválidos (todos os dígitos iguais)
        const invalidPatterns = [
            '11111111111', '22222222222', '33333333333', '44444444444',
            '55555555555', '66666666666', '77777777777', '88888888888',
            '99999999999', '00000000000'
        ];
        
        if (invalidPatterns.includes(cleanedPhone)) {
            return false;
        }
        
        return true;
    }

    function getValidationMessage(phone) {
        const cleanedPhone = phone.replace(/\D/g, '');
        
        if (cleanedPhone.length === 0) {
            return '';
        }
        
        if (cleanedPhone.length < 11) {
            return 'Número incompleto. Digite (DDD) + 9 dígitos do celular.';
        }
        
        if (cleanedPhone.length > 11) {
            return 'Número muito longo. Use apenas (DDD) + 9 dígitos do celular.';
        }
        
        const ddd = cleanedPhone.substring(0, 2);
        const cellNumber = cleanedPhone.substring(2);
        
        const validDDDs = [
            '11', '12', '13', '14', '15', '16', '17', '18', '19',
            '21', '22', '24', '27', '28', '31', '32', '33', '34', '35', '37', '38',
            '41', '42', '43', '44', '45', '46', '47', '48', '49',
            '51', '53', '54', '55', '61', '62', '63', '64', '65', '66', '67',
            '68', '69', '71', '73', '74', '75', '77', '79',
            '81', '82', '83', '84', '85', '86', '87', '88', '89',
            '91', '92', '93', '94', '95', '96', '97', '98', '99'
        ];
        
        if (!validDDDs.includes(ddd)) {
            return `DDD ${ddd} não é válido. Verifique o código da sua região.`;
        }
        
        if (!cellNumber.startsWith('9')) {
            return 'Apenas números de celular são aceitos. Celulares começam com 9.';
        }
        
        const invalidPatterns = [
            '11111111111', '22222222222', '33333333333', '44444444444',
            '55555555555', '66666666666', '77777777777', '88888888888',
            '99999999999', '00000000000'
        ];
        
        if (invalidPatterns.includes(cleanedPhone)) {
            return 'Número inválido. Digite um número de celular real.';
        }
        
        return '';
    }

    function updateButtonState() {
        const currentInput = phoneInput.value;
        const isValid = isValidCellPhone(currentInput);
        const validationMessage = getValidationMessage(currentInput);
        
        // Atualiza estado do botão
        loginBtn.disabled = !isValid;
        
        // Gerencia mensagem de erro
        if (validationMessage && currentInput.replace(/\D/g, '').length > 0) {
            showError(validationMessage);
        } else {
            hideError();
        }
        
        // Adiciona/remove classes visuais do input
        if (currentInput.replace(/\D/g, '').length > 0) {
            if (isValid) {
                phoneInput.style.borderColor = '#10b981';
                phoneInput.style.boxShadow = '0 0 0 3px rgba(16, 185, 129, 0.2)';
            } else {
                phoneInput.style.borderColor = '#ef4444';
                phoneInput.style.boxShadow = '0 0 0 3px rgba(239, 68, 68, 0.2)';
            }
        } else {
            phoneInput.style.borderColor = '#e2e8f0';
            phoneInput.style.boxShadow = 'none';
        }
    }

    // Event listeners para validação em tempo real
    phoneInput.addEventListener('input', updateButtonState);
    phoneInput.addEventListener('paste', () => {
        setTimeout(updateButtonState, 100);
    });
    
    // Não mostrar erro nem habilitar botão no carregamento inicial
    loginBtn.disabled = true;

    // Event listener principal do botão de login
    loginBtn.addEventListener('click', async () => {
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
            loginBtn.disabled = true;
            loginBtn.textContent = 'Verificando...';
            
            const userData = await ApiService.getUserByPhone(phone);
            
            if (userData) {
                debugger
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
            loginBtn.disabled = false;
            loginBtn.textContent = 'Acessar';
        }
    });

    // Permite envio com Enter
    phoneInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !loginBtn.disabled) {
            loginBtn.click();
        }
    });

    function redirectBasedOnRole(userData) {
        // Check Tipo_Qrcode and Tipo properties for routing
        if (userData.Tipo_Qrcode === 'dinamico' && userData.tipo === CONFIG.ROLES.GUEST) {
            window.location.href = '../convidado/convidado.component.html';
        } else if (userData.cargo === CONFIG.ROLES.ENTRY_ATTENDANT) {
            window.location.href = '../scanner/scanner.component.html';
        } else if (userData.cargo === CONFIG.ROLES.BOOTH_ATTENDANT) {
            window.location.href = '../scanner/scanner.component.html';
        } else {
            showError('Função de usuário não reconhecida');
        }
    }
});