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

    // Create logout confirmation modal
    function createLogoutModal() {
        const modalHtml = `
            <div id="logout-modal" class="modal">
                <div class="modal-content">
                    <h2>Sair da Conta</h2>
                    <p>Tem certeza que deseja sair?</p>
                    <div class="modal-buttons">
                        <button id="confirm-logout" class="btn btn-danger">Sair</button>
                        <button id="cancel-logout" class="btn btn-secondary">Cancelar</button>
                    </div>
                </div>
            </div>
        `;
        
        const modalContainer = document.createElement('div');
        modalContainer.innerHTML = modalHtml;
        document.body.appendChild(modalContainer.firstElementChild);

        const modal = document.getElementById('logout-modal');
        const confirmBtn = document.getElementById('confirm-logout');
        const cancelBtn = document.getElementById('cancel-logout');

        confirmBtn.addEventListener('click', () => {
            // Clear all session-related data
            SessionService.clear(); // Clears current user
            localStorage.clear(); // Additional safeguard to clear all local storage
            
            // Redirect to login page with absolute path
            window.location.href = '../login/login.component.html';
        });

        cancelBtn.addEventListener('click', () => {
            modal.remove();
        });

        // Close modal if clicked outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });

        // Add some basic CSS for the modal
        const style = document.createElement('style');
        style.textContent = `
            .modal {
                position: fixed;
                z-index: 1000;
                left: 0;
                top: 0;
                width: 100%;
                height: 100%;
                overflow: auto;
                background-color: rgba(0,0,0,0.4);
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .modal-content {
                background-color: #fefefe;
                padding: 20px;
                border-radius: 10px;
                width: 300px;
                text-align: center;
                box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            }
            .modal-buttons {
                display: flex;
                justify-content: space-between;
                margin-top: 20px;
            }
            .btn {
                padding: 10px 20px;
                border: none;
                border-radius: 5px;
                cursor: pointer;
                transition: background-color 0.3s;
            }
            .btn-danger {
                background-color: #dc3545;
                color: white;
            }
            .btn-secondary {
                background-color: #6c757d;
                color: white;
            }
            .btn:hover {
                opacity: 0.9;
            }
        `;
        document.head.appendChild(style);
    }

    // 12. Função de logout
    window.logout = function() {
        createLogoutModal();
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
        transactionsList.innerHTML = 'Nenhuma transação encontrada';
    }
});
