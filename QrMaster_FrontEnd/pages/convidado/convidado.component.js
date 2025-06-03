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
                
                // Update guestData reference and reload transaction history
                Object.assign(guestData, updatedUserData);
                loadTransactionHistory();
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

    // Attach refund event to button
    const refundBtn = document.getElementById('refund-btn');
    if (refundBtn) {
        refundBtn.addEventListener('click', () => showRefundModal());
    }

    // Refund functionality
    function parseMoneyInput(value) {
        if (!value) return 0;
        return parseFloat(
            value
                .replace('R$', '')
                .replace(/\./g, '')
                .replace(',', '.')
        );
    }

    function showMessage(text, type = 'info') {
        const messageDiv = document.createElement('div');
        messageDiv.className = `feedback-message ${type}`;
        messageDiv.innerHTML = `
            <span class="message-icon">${getMessageIcon(type)}</span>
            <span class="message-text">${text}</span>
        `;
        
        document.body.appendChild(messageDiv);
        setTimeout(() => messageDiv.remove(), 4000);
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

    function showRefundModal() {
        const existingModal = document.getElementById('refund-modal');
        if (existingModal) {
            existingModal.remove();
        }

        const modalHtml = `
            <div id="refund-modal" class="modal refund-modal">
                <div class="modal-content">
                    <h2>💸 Solicitar Extorno</h2>
                    <p><strong>Seu Telefone:</strong> ${guestData.telefone}</p>
                    <p><strong>Saldo Atual:</strong> R$ ${guestData.saldo.toFixed(2)}</p>
                    
                    <div class="input-group">
                        <label for="refund-amount">Valor do Extorno</label>
                        <input 
                            type="text" 
                            id="refund-amount" 
                            placeholder="R$ 0,00"
                            class="refund-input"
                        >
                    </div>
                    
                    <div class="input-group">
                        <label for="refund-reason">Motivo do Extorno</label>
                        <select id="refund-reason" class="refund-reason-select">
                            <option value="Comida fria ou estragada">Comida fria ou estragada</option>
                            <option value="Produto não disponível">Produto não disponível</option>
                            <option value="Erro no pedido">Erro no pedido</option>
                            <option value="Brincadeira não funcionou">Brincadeira não funcionou</option>
                            <option value="Fila muito longa">Fila muito longa</option>
                            <option value="Cobrança duplicada">Cobrança duplicada</option>
                            <option value="Desistência da compra">Desistência da compra</option>
                            <option value="Outros">Outros</option>
                        </select>
                    </div>
                    
                    <div class="modal-buttons">
                        <button id="confirm-refund" class="btn btn-danger">Solicitar Extorno</button>
                        <button id="cancel-refund" class="btn btn-secondary">Cancelar</button>
                    </div>
                </div>
            </div>
        `;

        const modalContainer = document.createElement('div');
        modalContainer.innerHTML = modalHtml;
        document.body.appendChild(modalContainer.firstElementChild);

        const modal = document.getElementById('refund-modal');
        const confirmBtn = document.getElementById('confirm-refund');
        const cancelBtn = document.getElementById('cancel-refund');
        const refundAmountInput = document.getElementById('refund-amount');

        confirmBtn.addEventListener('click', () => processRefund());
        cancelBtn.addEventListener('click', () => modal.remove());

        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.remove();
        });

        // Focus on amount input
        refundAmountInput.focus();
    }

    async function processRefund() {
        const refundAmountInput = document.getElementById('refund-amount');
        const refundReasonSelect = document.getElementById('refund-reason');
        const modal = document.getElementById('refund-modal');

        if (!refundAmountInput || !refundReasonSelect) {
            showMessage('Campos obrigatórios não encontrados', 'error');
            return;
        }

        const refundAmount = parseMoneyInput(refundAmountInput.value);
        const refundReason = refundReasonSelect.value;

        if (isNaN(refundAmount) || refundAmount <= 0) {
            showMessage('Valor de extorno inválido', 'error');
            return;
        }

        if (!refundReason) {
            showMessage('Motivo do extorno é obrigatório', 'error');
            return;
        }

        try {
            modal.remove();
            
            const result = await ApiService.refundBalance(
                guestData.telefone,
                refundAmount,
                'GUEST_REQUEST', // Guest-initiated refund
                refundReason
            );

            showMessage('Solicitação de extorno enviada com sucesso', 'success');
            
            // Refresh guest data to show updated balance
            const updatedUserData = await ApiService.getUserByPhone(guestData.telefone);
            if (updatedUserData) {
                SessionService.setUser(updatedUserData);
                const balanceElement = document.getElementById('balance');
                balanceElement.textContent = formatCurrency(updatedUserData.saldo || 0);
                
                // Update guestData reference and reload transaction history
                Object.assign(guestData, updatedUserData);
                loadTransactionHistory();
            }

        } catch (error) {
            console.error('Erro ao processar extorno:', error);
            showMessage(error.message || 'Erro ao processar extorno', 'error');
        }
    }

    // Load transaction history
    function loadTransactionHistory() {
        const transactionsList = document.getElementById('transactions-list');
        
        if (guestData.historico && guestData.historico.length > 0) {
            transactionsList.innerHTML = ''; // Clear existing content
            
            guestData.historico.forEach(transaction => {
                const li = document.createElement('li');
                li.className = 'transaction-item';
                
                // Format date
                const date = new Date(transaction.Dt_Transacao);
                const formattedDate = date.toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                });
                
                // Determine transaction type and icon
                const isCredit = transaction.Tipo_Operacao.toLowerCase() === 'credito';
                const icon = isCredit ? '💰' : '🛒';
                const typeClass = isCredit ? 'credit' : 'debit';
                const sign = isCredit ? '+' : '-';
                
                // Get product name or operation description
                const description = transaction.Produto || (isCredit ? 'Crédito adicionado' : 'Débito realizado');
                
                li.innerHTML = `
                    <div class="transaction-header">
                        <span class="transaction-icon">${icon}</span>
                        <div class="transaction-info">
                            <span class="transaction-description">${description}</span>
                            <span class="transaction-date">${formattedDate}</span>
                        </div>
                        <span class="transaction-amount ${typeClass}">
                            ${sign} ${formatCurrency(parseFloat(transaction.Valor_Transacao))}
                        </span>
                    </div>
                    <div class="transaction-details">
                        <small>Saldo anterior: ${formatCurrency(parseFloat(transaction.Saldo_Anterior))}</small>
                        <small>Saldo atual: ${formatCurrency(parseFloat(transaction.Saldo_Atual))}</small>
                    </div>
                `;
                
                transactionsList.appendChild(li);
            });
        } else {
            transactionsList.innerHTML = '<li class="no-transactions">Nenhuma transação encontrada</li>';
        }
    }
    
    // Initial load of transaction history
    loadTransactionHistory();
});
