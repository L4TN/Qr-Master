// API Service Layer - Centralizes all API calls
import { CONFIG } from '../config.js';

const API_BASE_URL = CONFIG.API.BASE_URL;

class ApiService {
    static async getUserByPhone(phone) {
        const response = await fetch(`${API_BASE_URL}${CONFIG.API.ENDPOINTS.USER}?telefone=${phone}`, {
            headers: {
                'x-api-key': CONFIG.API.API_KEY
            }
        });
        return this._handleResponse(response);
    }
    
    static async creditBalance(telefone, valor, atendente_id) {
        const response = await fetch(`${API_BASE_URL}${CONFIG.API.ENDPOINTS.CREDIT}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': CONFIG.API.API_KEY
            },
            body: JSON.stringify({
                telefone,
                valor,
                atendente_id
            })
        });
        return this._handleResponse(response);
    }
    
    static async debitBalance(telefone, valor, produto, atendente_id) {
        const response = await fetch(`${API_BASE_URL}${CONFIG.API.ENDPOINTS.DEBIT}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': CONFIG.API.API_KEY
            },
            body: JSON.stringify({
                telefone,
                valor,
                produto,
                atendente_id
            })
        });
        return this._handleResponse(response);
    }
    
    static async refundBalance(telefone, valor, atendente_id, motivo = 'Extorno solicitado') {
        const response = await fetch(`${API_BASE_URL}${CONFIG.API.ENDPOINTS.REFUND}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': CONFIG.API.API_KEY
            },
            body: JSON.stringify({
                telefone,
                valor,
                atendente_id,
                motivo
            })
        });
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
window.ApiService = ApiService;
