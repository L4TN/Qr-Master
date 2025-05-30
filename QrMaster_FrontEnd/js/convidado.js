document.addEventListener('DOMContentLoaded', () => {
    // 1. Verificação dos dados do convidado
    let guestData;
    try {
        const storedData = localStorage.getItem('guestData');
        if (storedData) {
            guestData = JSON.parse(storedData);
        }
    } catch (e) {
        console.error('Erro ao ler dados do convidado:', e);
        guestData = null;
    }

    // 2. Verificação de acesso (comentada para desenvolvimento)
    // if (!guestData) {
    //     window.location.href = 'index.html';
    //     return;
    // }

    // 3. Elementos da interface
    const qrCodeDiv = document.getElementById('qr-code');
    const balanceDiv = document.getElementById('balance');
    const refreshBtn = document.getElementById('refresh-btn');
    const transactionsList = document.getElementById('transactions-list');
    const logoutBtn = document.getElementById('logout-btn');

    // 4. Modo de desenvolvimento
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('dev')) {
        guestData = {
            id: '941628817-GUUID123',
            qr_code: '941628817-GUUID123-HASH123',
            telefone: '941628817',
            saldo: 50.00,
            transacoes: [
                {
                    Produto: 'Recarga',
                    Valor_Transacao: 20.00,
                    Tipo_Operacao: 'credito',
                    Dt_Transacao: Date.now() - 3600000
                },
                {
                    Produto: 'Refrigerante',
                    Valor_Transacao: 5.00,
                    Tipo_Operacao: 'debito',
                    Dt_Transacao: Date.now() - 1800000
                },
                {
                    Produto: 'Pastel',
                    Valor_Transacao: 7.00,
                    Tipo_Operacao: 'debito',
                    Dt_Transacao: Date.now() - 900000
                }
            ]
        };
        localStorage.setItem('guestData', JSON.stringify(guestData));
    }

    // 5. Inicialização da tela
    initGuestScreen();

    function initGuestScreen() {
        // Gera QR Code
        if (qrCodeDiv && guestData?.qr_code) {
            new QRGenerator('qr-code').generate(guestData.qr_code);
        }

        // Atualiza saldo e transações
        updateBalance();

        // Configura eventos
        if (refreshBtn) {
            refreshBtn.addEventListener('click', updateBalance);
        }

        if (logoutBtn) {
            logoutBtn.addEventListener('click', logout);
        }

        // Atualização automática a cada 30 segundos
        setInterval(updateBalance, 30000);
    }

    // 6. Atualização do saldo e transações
    async function updateBalance() {
        const refreshBtn = document.getElementById('refresh-btn');
        try {
            showLoading(true);
            if (refreshBtn) refreshBtn.classList.add('refreshing');
            
            // Simulação para desenvolvimento
            const isDevMode = guestData?.id?.includes('DEV') || 
                             new URLSearchParams(window.location.search).has('dev');
            
            if (isDevMode) {
                // Dados simulados
                await new Promise(resolve => setTimeout(resolve, 500)); // Simula delay
                updateUI(guestData.saldo, guestData.transacoes);
                return;
            }

            // Requisição real para produção
            const response = await fetch(`${CONFIG.API.BASE_URL}${CONFIG.API.ENDPOINTS.HISTORY}?id=${guestData.id}`);
            
            if (!response.ok) {
                throw new Error(`Erro ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            updateUI(data.saldo, data.transacoes);
            
        } catch (error) {
            console.error('Erro ao atualizar dados:', error);
            showMessage('Erro ao carregar dados. Tente novamente.', 'error');
        } finally {
            showLoading(false);
            if (refreshBtn) refreshBtn.classList.remove('refreshing');
        }
    }

    // 7. Atualização da interface
    function updateUI(saldo, transacoes) {
        if (balanceDiv) {
            balanceDiv.textContent = formatCurrency(saldo);
            balanceDiv.classList.add('updated');
            setTimeout(() => {
                balanceDiv.classList.remove('updated');
            }, 1000);
        }
        
        if (transacoes && transactionsList) {
            renderTransactions(transacoes);
        }
    }

    // 8. Renderização das transações
    function renderTransactions(transactions) {
        if (!transactionsList) return;
        
        transactionsList.innerHTML = transactions
            .sort((a, b) => new Date(b.Dt_Transacao) - new Date(a.Dt_Transacao))
            .map(t => `
                <li>
                    <span class="date">${formatDate(t.Dt_Transacao)}</span>
                    <span class="product">${t.Produto}</span>
                    <span class="${t.Tipo_Operacao}">
                        ${formatValue(t.Valor_Transacao, t.Tipo_Operacao)}
                    </span>
                </li>
            `).join('');
    }

    // 9. Formatação de valores
    function formatValue(value, type) {
        const formatted = formatCurrency(Math.abs(value));
        return type === 'debito' ? `- ${formatted}` : `+ ${formatted}`;
    }

    // 10. Feedback de carregamento
    function showLoading(show) {
        if (refreshBtn) {
            refreshBtn.disabled = show;
            refreshBtn.querySelector('img').style.opacity = show ? '0.5' : '1';
        }
    }

    // 11. Sistema de mensagens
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

    // 12. Função de logout
    function logout() {
        if (confirm('Deseja realmente sair?')) {
            localStorage.removeItem('guestData');
            window.location.href = 'index.html';
        }
    }
});

