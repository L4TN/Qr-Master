// login.component.js V2 - Versão Totalmente Corrigida
import ApiService from '../../js/services/api.js';
 
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM carregado, iniciando componente de login...');
    
    const phoneInput = document.getElementById('phone-input');
    const loginBtn = document.getElementById('login-btn');
    const errorMsg = document.getElementById('error-message');
    const errorText = document.getElementById('error-text');

    // Verificação de elementos essenciais
    if (!phoneInput) {
        console.error('phone-input não encontrado!');
        return;
    }
    if (!loginBtn) {
        console.error('login-btn não encontrado!');
        return;
    }
    if (!errorMsg) {
        console.error('error-message não encontrado!');
        return;
    }
    if (!errorText) {
        console.error('error-text não encontrado!');
        return;
    }

    console.log('Todos os elementos encontrados');

    // Ativa o foco no input
    phoneInput.focus();
    
    // Aplica máscara jQuery se disponível
    setTimeout(() => {
        if (typeof $ !== 'undefined' && $.fn && $.fn.mask) {
            try {
                $('#phone-input').mask('(00) 90000-0000', {
                    placeholder: '(11) 99999-9999'
                });
                console.log('Máscara jQuery aplicada');
            } catch (e) {
                console.warn('Erro ao aplicar máscara jQuery:', e);
            }
        } else {
            console.warn('jQuery ou plugin de máscara não disponível');
        }
    }, 100);

    // Lista de DDDs válidos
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

    // Padrões inválidos
    const invalidPatterns = [
        '11111111111', '22222222222', '33333333333', '44444444444',
        '55555555555', '66666666666', '77777777777', '88888888888',
        '99999999999', '00000000000'
    ];

    function showError(message) {
        console.log('Mostrando erro:', message);
        errorText.textContent = message;
        errorMsg.classList.add('show');
        
        setTimeout(() => {
            errorMsg.classList.remove('show');
        }, 5000);
    }

    function hideError() {
        console.log('Escondendo erro');
        errorMsg.classList.remove('show');
    }

    function isValidCellPhone(phone) {
        if (!phone) return false;
        
        const cleanedPhone = phone.replace(/\D/g, '');
        console.log('Validando telefone limpo:', cleanedPhone);
        
        if (cleanedPhone.length !== 11) {
            console.log('Tamanho inválido:', cleanedPhone.length);
            return false;
        }
        
        const ddd = cleanedPhone.substring(0, 2);
        const cellNumber = cleanedPhone.substring(2);
        
        if (!validDDDs.includes(ddd)) {
            console.log('DDD inválido:', ddd);
            return false;
        }
        
        if (!cellNumber.startsWith('9')) {
            console.log('Não é celular (não começa com 9):', cellNumber);
            return false;
        }
        
        if (invalidPatterns.includes(cleanedPhone)) {
            console.log('Padrão inválido:', cleanedPhone);
            return false;
        }
        
        console.log('Telefone válido!');
        return true;
    }

    function getValidationMessage(phone) {
        if (!phone) return '';
        
        const cleanedPhone = phone.replace(/\D/g, '');
        
        if (cleanedPhone.length === 0) return '';
        
        if (cleanedPhone.length < 11) {
            return 'Número incompleto. Digite (DDD) + 9 dígitos do celular.';
        }
        
        if (cleanedPhone.length > 11) {
            return 'Número muito longo. Use apenas (DDD) + 9 dígitos do celular.';
        }
        
        const ddd = cleanedPhone.substring(0, 2);
        const cellNumber = cleanedPhone.substring(2);
        
        if (!validDDDs.includes(ddd)) {
            return `DDD ${ddd} não é válido. Verifique o código da sua região.`;
        }
        
        if (!cellNumber.startsWith('9')) {
            return 'Apenas números de celular são aceitos. Celulares começam com 9.';
        }
        
        if (invalidPatterns.includes(cleanedPhone)) {
            return 'Número inválido. Digite um número de celular real.';
        }
        
        return '';
    }

    function updateInputStyles(isValid, hasContent) {
        if (hasContent) {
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

    function updateButtonState() {
        const currentInput = phoneInput.value || '';
        const cleanedInput = currentInput.replace(/\D/g, '');
        const hasContent = cleanedInput.length > 0;
        const isValid = isValidCellPhone(currentInput);
        const validationMessage = getValidationMessage(currentInput);
        
        console.log('=== Estado do botão ===');
        console.log('Input atual:', currentInput);
        console.log('Input limpo:', cleanedInput);
        console.log('Tem conteúdo:', hasContent);
        console.log('É válido:', isValid);
        console.log('Mensagem:', validationMessage);
        
        // Atualiza estado do botão
        loginBtn.disabled = !isValid;
        console.log('Botão desabilitado:', loginBtn.disabled);
        
        // Gerencia mensagem de erro
        if (validationMessage && hasContent) {
            showError(validationMessage);
        } else {
            hideError();
        }
        
        // Atualiza estilos visuais
        updateInputStyles(isValid, hasContent);
    }

    // Estado inicial
    loginBtn.disabled = true;
    console.log('Estado inicial: botão desabilitado');

    // Event listeners
    phoneInput.addEventListener('input', function(e) {
        console.log('=== EVENT: input ===');
        console.log('Valor atual:', e.target.value);
        updateButtonState();
    });
    
    phoneInput.addEventListener('keyup', function(e) {
        console.log('=== EVENT: keyup ===');
        console.log('Valor atual:', e.target.value);
        updateButtonState();
    });
    
    phoneInput.addEventListener('paste', function(e) {
        console.log('=== EVENT: paste ===');
        setTimeout(() => {
            console.log('Após paste:', phoneInput.value);
            updateButtonState();
        }, 100);
    });
    
    phoneInput.addEventListener('change', function(e) {
        console.log('=== EVENT: change ===');
        console.log('Valor atual:', e.target.value);
        updateButtonState();
    });
    
    // Permite envio com Enter
    phoneInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && !loginBtn.disabled) {
            console.log('Enter pressionado, clicando no botão');
            loginBtn.click();
        }
    });
    
    // Event listener para o botão de login
    loginBtn.addEventListener('click', async function(e) {
        e.preventDefault();
        console.log('=== CLICOU NO BOTÃO ===');
        
        const phone = phoneInput.value;
        console.log('Telefone a ser validado:', phone);
        
        if (!isValidCellPhone(phone)) {
            showError('Por favor, digite um número válido');
            return;
        }

        const cleanPhone = phone.replace(/\D/g, '');
        console.log('Telefone limpo para API:', cleanPhone);
        
        const loadingIndicator = document.getElementById('loading-indicator');
        
        try {
            if (loadingIndicator) {
                loadingIndicator.style.display = 'block';
            }
            loginBtn.disabled = true;
            loginBtn.textContent = 'Verificando...';
            
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            const userData = await ApiService.getUserByPhone(cleanPhone);
            SessionService.setUser(userData);
            
            // Redireciona baseado no cargo do usuário
            const role = userData.Cargo || userData.cargo;
            if (role === CONFIG.ROLES.GUEST) {
                window.location.href = '../convidado/convidado.component.html';
            } else if (role === CONFIG.ROLES.ENTRY_ATTENDANT) {
                window.location.href = '../scanner-entrada/scanner-entrada.component.html';
            } else if (role === CONFIG.ROLES.BOOTH_ATTENDANT) {
                window.location.href = '../scanner-barraca/scanner-barraca.component.html';
            }
            
            console.log("Usuário encontrado:", userData);
            
        } catch (error) {
            console.error('Erro no login:', error);
            showError(error.message || 'Erro ao verificar usuário');
        } finally {
            if (loadingIndicator) {
                loadingIndicator.style.display = 'none';
            }
            loginBtn.disabled = false;
            loginBtn.textContent = 'Acessar';
        }
    });

    // Teste inicial após 1 segundo
    setTimeout(() => {
        console.log('=== TESTE INICIAL ===');
        updateButtonState();
    }, 1000);

    console.log('Login component totalmente inicializado');
});
