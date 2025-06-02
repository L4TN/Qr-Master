import { CONFIG } from '../../js/config.js';
import { SessionService } from '../../js/services/session.js';

class ScannerComponent {
    constructor(options = {}) {
        this.options = {
            mode: 'entry', // 'entry', 'booth', 'login'
            onScanSuccess: options.onScanSuccess,
            ...options
        };

        this.html5QrCode = null;
        this.currentGuestId = null;
        this.currentGuestData = null;
        this.attendant = null;

        this.initializeComponent();
    }

    async initializeComponent() {
        document.addEventListener('DOMContentLoaded', () => this.setupComponent());
    }

    async setupComponent() {
        // Authentication and role verification
        this.attendant = this.verifyAuthentication();
        if (!this.attendant) return;

        this.updateAttendantInfo();
        this.setupEventListeners();
        this.initScanner();
    }

    verifyAuthentication() {
        const attendant = SessionService.getUser();
        const requiredRole = this.getRoleForMode();

        if (!attendant || SessionService.getUserRole() !== requiredRole) {
            window.location.href = '../login/login.component.html';
            return null;
        }

        return attendant;
    }

    getRoleForMode() {
        const roleMap = {
            'entry': CONFIG.ROLES.ENTRY_ATTENDANT,
            'booth': CONFIG.ROLES.BOOTH_ATTENDANT,
            'login': null // No specific role for login
        };
        return roleMap[this.options.mode];
    }

    updateAttendantInfo() {
        const attendantNameEl = document.getElementById('attendant-name');
        if (attendantNameEl) {
            attendantNameEl.textContent = this.attendant?.Nome || 'Atendente';
        }
    }

    setupEventListeners() {
        // Logout
        window.logout = () => this.logout();

        // Credit form
        const creditForm = document.getElementById('credit-form');
        if (creditForm) {
            creditForm.addEventListener('submit', (e) => this.handleCreditSubmit(e));
        }

        // Extorno button
        const extornoBtn = document.getElementById('extornar-btn');
        if (extornoBtn) {
            extornoBtn.addEventListener('click', () => this.handleExtorno());
        }
    }

    async initScanner() {
        try {
            this.html5QrCode = new Html5Qrcode("qr-reader");
            
            await this.html5QrCode.start(
                { facingMode: "environment" },
                { 
                    fps: 10,
                    qrbox: { width: 250, height: 250 },
                    aspectRatio: 1.0
                },
                (decodedText) => this.onScanSuccess(decodedText),
                this.onScanError
            );

            this.updateScannerStatus('🎯 Posicione o QR Code na área de leitura');
        } catch (error) {
            console.error('Scanner initialization error:', error);
            this.showMessage('Erro ao acessar a câmera. Verifique as permissões.', 'error');
        }
    }

    async onScanSuccess(decodedText) {
        try {
            await this.html5QrCode.stop();
            this.updateScannerStatus('⏳ Processando...');
            
            if (this.options.onScanSuccess) {
                await this.options.onScanSuccess(decodedText, this);
            } else {
                // Default behavior
                await this.defaultScanHandler(decodedText);
            }
        } catch (error) {
            console.error('QR Code processing error:', error);
            this.showMessage('Erro ao processar QR Code', 'error');
            this.restartScanner();
        }
    }

    async defaultScanHandler(decodedText) {
        // Implement default scan handling logic
        console.log('Scanned:', decodedText);
        this.showMessage('QR Code escaneado com sucesso!', 'success');
    }

    onScanError(error) {
        if (!error.includes('No MultiFormat Readers')) {
            console.warn('Scanner error:', error);
        }
    }

    restartScanner() {
        // Reset UI and restart scanner
        document.getElementById('operation-section').classList.add('hidden');
        document.getElementById('scanner-section').classList.remove('hidden');
        
        this.currentGuestId = null;
        this.currentGuestData = null;
        
        setTimeout(() => {
            if (this.html5QrCode) {
                this.html5QrCode.stop().then(() => {
                    this.initScanner();
                }).catch(err => {
                    console.error("Error stopping scanner:", err);
                    this.initScanner();
                });
            } else {
                this.initScanner();
            }
        }, 500);
    }

    logout() {
        if (confirm('Deseja realmente sair?')) {
            if (this.html5QrCode) {
                this.html5QrCode.stop().catch(console.error);
            }
            SessionService.clear();
            window.location.href = '../login/login.component.html';
        }
    }

    // Utility methods
    showMessage(text, type) {
        // Implement message display logic
    }

    updateScannerStatus(message) {
        const statusEl = document.getElementById('scanner-status');
        if (statusEl) {
            statusEl.innerHTML = `<p>${message}</p>`;
        }
    }

    // Additional methods for credit, extorno, etc.
    async handleCreditSubmit(e) {
        // Implement credit submission logic
    }

    async handleExtorno() {
        // Implement extorno logic
    }
}

export default ScannerComponent;
