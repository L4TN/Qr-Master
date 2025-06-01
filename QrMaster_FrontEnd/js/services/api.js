// API Service Layer - Centralizes all API calls

const API_BASE_URL = CONFIG.API.BASE_URL;

class ApiService {
    static async getUserByPhone(phone) {
        const response = await fetch(`${API_BASE_URL}${CONFIG.API.ENDPOINTS.USER}?telefone=${phone}`);
        return this._handleResponse(response);
    }

    static async getGuestByQrCode(qrCodeId) {
        const response = await fetch(`${API_BASE_URL}${CONFIG.API.ENDPOINTS.QRCODE}?id=${qrCodeId}`);
        return this._handleResponse(response);
    }

    static async creditBalance(qrCodeId, value, attendantId) {
        const response = await fetch(`${API_BASE_URL}${CONFIG.API.ENDPOINTS.CREDIT}`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${attendantId}`
            },
            body: JSON.stringify({
                qrcode_id: qrCodeId,
                valor: value,
                atendente_id: attendantId
            })
        });
        return this._handleResponse(response);
    }

    static async debitBalance(qrCodeId, value, product, attendantId) {
        const response = await fetch(`${API_BASE_URL}${CONFIG.API.ENDPOINTS.DEBIT}`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${attendantId}`
            },
            body: JSON.stringify({
                qrcode_id: qrCodeId,
                valor: value,
                produto: product,
                atendente_id: attendantId
            })
        });
        return this._handleResponse(response);
    }

    static async refundBalance(qrCodeId, attendantId) {
        const response = await fetch(`${API_BASE_URL}${CONFIG.API.ENDPOINTS.EXTORNO}`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${attendantId}`
            },
            body: JSON.stringify({
                qrcode_id: qrCodeId,
                atendente_id: attendantId
            })
        });
        return this._handleResponse(response);
    }

    static async getTransactionHistory(guestId) {
        const response = await fetch(`${API_BASE_URL}${CONFIG.API.ENDPOINTS.HISTORY}?id=${guestId}`);
        return this._handleResponse(response);
    }

    static async _handleResponse(response) {
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || `HTTP error! status: ${response.status}`);
        }
        return response.json();
    }
}

export default ApiService;
