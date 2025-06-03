import { CONFIG } from '../../js/config.js';
import { SessionService } from '../../js/services/session.js';
import { ApiService } from '../../js/services/api.js';
import { v4 as uuidv4 } from 'https://jspm.dev/uuid';

class ScannerComponent {
    constructor() {
        this.state = {
            html5QrCode: null,
            currentGuestId: null,
            currentGuestData: null,
            attendant: null
        };
        this.initializeComponent();
    }

    async initializeComponent() {
        this.validateAndSetupUser();
        await this.initScanner();
        this.setupEventListeners();
    }

    validateAndSetupUser() {
        const attendant = SessionService.getUser();
        if (!attendant) {
            window.location.href = '../login/login.component.html';
        }
        this.state.attendant = attendant;
        this.updateAttendantInfo();
    }

    updateAttendantInfo() {
        const attendantNameEl = document.getElementById('attendant-name');
        attendantNameEl && (attendantNameEl.textContent = 
            `${this.state.attendant.nome} - ${this.state.attendant.cargo}`);
    }

    async initScanner() {
        try {
            this.state.html5QrCode = new Html5Qrcode("qr-reader");
            await this.state.html5QrCode.start(
                { facingMode: "environment" },
                { 
                    fps: 10,
                    qrbox: { width: 240, height: 150 },
                    aspectRatio: 1.0
                },
                this.handleScanSuccess.bind(this),
                this.handleScanError.bind(this)
            );
        } catch (error) {
            this.showMessage('Error accessing camera', 'error');
        }
    }

    async handleScanSuccess(decodedText) {
        try {
            await this.state.html5QrCode.stop();
            
            // Validate phone number more strictly
            if (!this.isValidPhone(decodedText)) {
                this.showMessage('Invalid phone number', 'error');
                this.restartScanner();
                return;
            }

            this.state.currentGuestId = `${decodedText}-${uuidv4()}`;
            await this.processGuestData(decodedText);
        } catch (error) {
            console.error('Scan processing error:', error);
            this.showMessage('Error processing QR Code', 'error');
            this.restartScanner();
        }
    }

    handleScanError(error) {
        if (!error.includes('No MultiFormat Readers')) {
            console.warn('Scanner error:', error);
        }
    }

    isValidPhone(phone) {
        // More robust phone validation
        const phoneRegex = /^[1-9]{2}[9]?[0-9]{8}$/;
        return phoneRegex.test(phone);
    }

    async processGuestData(phone) {
        try {
            this.toggleSections();
            const guestData = await this.fetchGuestData(phone);
            
            // Additional validation of guest data
            if (!guestData || !guestData.telefone) {
                this.showMessage('Guest not found', 'error');
                this.restartScanner();
                return;
            }

            this.state.currentGuestData = guestData;
            this.displayGuestInfo(guestData);
        } catch (error) {
            console.error('Guest data fetch error:', error);
            this.showMessage('Error fetching guest data', 'error');
            this.restartScanner();
        }
    }

    async fetchGuestData(phone) {
        try {
            // Use actual API call to fetch user data
            const userData = await ApiService.getUserByPhone(phone);
            
            // If no user found, show error
            if (!userData) {
                this.showMessage('User not registered', 'error');
                return null;
            }

            return userData;
        } catch (error) {
            console.error('API fetch error:', error);
            this.showMessage('Network error', 'error');
            return null;
        }
    }

    toggleSections() {
        document.getElementById('scanner-section').classList.toggle('hidden');
        document.getElementById('operation-section').classList.toggle('hidden');
    }

    displayGuestInfo(guestData) {
        const guestInfoEl = document.getElementById('guest-info');
        guestInfoEl.innerHTML = `
            <p><strong>📱 Phone:</strong> ${guestData.telefone}</p>
            <p><strong>👤 Type:</strong> ${guestData.tipo || 'Unknown'}</p>
            <p><strong>💰 Balance:</strong> R$ ${(guestData.saldo || 0).toFixed(2)}</p>
        `;
    }

    restartScanner() {
        this.toggleSections();
        this.resetState();
        
        setTimeout(() => {
            if (this.state.html5QrCode) {
                this.state.html5QrCode.stop().then(() => this.initScanner());
            }
        }, 500);
    }

    resetState() {
        this.state.currentGuestId = null;
        this.state.currentGuestData = null;
    }

    showMessage(text, type) {
        const icons = {
            'success': '✅', 'error': '❌',
            'info': 'ℹ️', 'warning': '⚠️'
        };

        const messageDiv = document.createElement('div');
        messageDiv.className = `feedback-message ${type}`;
        messageDiv.innerHTML = `
            <span class="message-icon">${icons[type] || 'ℹ️'}</span>
            <span class="message-text">${text}</span>
        `;
        
        document.body.appendChild(messageDiv);
        setTimeout(() => messageDiv.remove(), 4000);
    }

    setupEventListeners() {
        window.resetScanner = () => this.restartScanner();
        window.addEventListener('beforeunload', () => {
            if (this.state.html5QrCode) {
                this.state.html5QrCode.stop().catch(console.error);
            }
        });
    }
}

document.addEventListener('DOMContentLoaded', () => new ScannerComponent());
