import { CONFIG } from '../../js/config.js';

import { SessionService } from '../../js/services/session.js'

document.addEventListener('DOMContentLoaded', () => {
    // 1. Verificação dos dados do convidado
    const guestData = SessionService.getUser();
    if (!guestData || SessionService.getUserRole() !== CONFIG.ROLES.GUEST) {
        window.location.href = '../login/login.component.html';
        return;
    }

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

    // Rest of the existing code remains the same...
});
