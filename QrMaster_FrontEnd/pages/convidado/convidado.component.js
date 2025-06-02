import { CONFIG } from '../../js/config.js';
import { SessionService } from '../../js/services/session.js'
import { QRGenerator } from '../../js/qrcode-generator.js';
import { ApiService } from '../../js/services/api.js';
import { formatCurrency } from '../../js/utils.js';

document.addEventListener('DOMContentLoaded', () => {
    // 1. Verificação dos dados do convidado
    const guestData = SessionService.getUser();
    if (!guestData || SessionService.getUserRole() !== CONFIG.ROLES.GUEST) {
        window.location.href = '../login/login.component.html';
        return;
    }

    // Generate QR Code with guest's phone number
    const qrGenerator = new QRGenerator('qr-code', 200);
    
    // Ensure phone number exists before generating QR Code
    if (guestData.telefone) {
        qrGenerator.generate(guestData.telefone);
    } else {
        console.error('No phone number available for QR Code generation');
        document.getElementById('qr-code').textContent = 'QR Code indisponível';
    }

    // Update balance display
    const balanceElement = document.getElementById('balance');
    balanceElement.textContent = formatCurrency(guestData.saldo || 0);

    // Refresh button functionality
    const refreshBtn = document.getElementById('refresh-btn');
    refreshBtn.addEventListener('click', async () => {
        try {
            refreshBtn.classList.add('refreshing');
            const updatedUserData = await ApiService.getUserByPhone(guestData.telefone);
            
            if (updatedUserData) {
                SessionService.setUser(updatedUserData);
                balanceElement.textContent = formatCurrency(updatedUserData.saldo || 0);
                
                // Regenerate QR Code in case of any changes
                qrGenerator.generate(updatedUserData.telefone);
            }
        } catch (error) {
            console.error('Error refreshing data:', error);
        } finally {
            refreshBtn.classList.remove('refreshing');
        }
    });

    // 12. Função de logout
    window.logout = function() {
        if (confirm('Deseja realmente sair?')) {
            // Clear all session-related data
            SessionService.clear(); // Clears current user
            localStorage.clear(); // Additional safeguard to clear all local storage
            
            // Redirect to login page with absolute path
            window.location.href = '../login/login.component.html';
        }
    }

    // Attach logout event to button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', window.logout);
    }

    // Load transaction history (placeholder)
    const transactionsList = document.getElementById('transactions-list');
    if (guestData.historico && guestData.historico.length > 0) {
        guestData.historico.forEach(transaction => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span class="date">${transaction.data}</span>
                <span class="product">${transaction.descricao}</span>
                <span class="${transaction.tipo === 'credito' ? 'credito' : 'debito'}">
                    ${transaction.tipo === 'credito' ? '+' : '-'} ${formatCurrency(transaction.valor)}
                </span>
            `;
            transactionsList.appendChild(li);
        });
    } else {
        transactionsList.innerHTML = '<li>Nenhuma transação encontrada</li>';
    }
});
