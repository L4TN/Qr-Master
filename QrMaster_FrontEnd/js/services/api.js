import { CONFIG } from '../config.js';

class ApiService {
    static async getUserByPhone(phone) {
        const response = await fetch(`${CONFIG.API.BASE_URL}${CONFIG.API.ENDPOINTS.USER}?telefone=${phone}`, {
            method: 'GET', // Explicitly set method
            headers: {
                'x-api-key': CONFIG.API.API_KEY
            }
        });
        return this._handleResponse(response);
    }
    
    static async creditBalance(telefone, valor, atendente_id) {
        const response = await fetch(`${CONFIG.API.BASE_URL}${CONFIG.API.ENDPOINTS.CREDIT}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': CONFIG.API.API_KEY,
                'Origin': window.location.origin,
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type, x-api-key'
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
        const response = await fetch(`${CONFIG.API.BASE_URL}${CONFIG.API.ENDPOINTS.DEBIT}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': CONFIG.API.API_KEY,
                'Origin': window.location.origin,
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type, x-api-key'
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
        const response = await fetch(`${CONFIG.API.BASE_URL}${CONFIG.API.ENDPOINTS.REFUND}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': CONFIG.API.API_KEY,
                'Origin': window.location.origin,
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type, x-api-key'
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

export { ApiService };
