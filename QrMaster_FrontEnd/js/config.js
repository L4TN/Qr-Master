// config.js - Versão Completa

const CONFIG = {
  // 1. Configurações da API
  API: {
    BASE_URL: 'https://api.quermesse.com/v2',
    TIMEOUT: 15000, // 15 segundos
    ENDPOINTS: {
      USER: '/usuario',           // GET ?telefone=
      QRCODE: '/qrcode',          // GET ?id=
      CREDIT: '/creditar',        // POST
      DEBIT: '/debitar',          // POST
      EXTORNO: '/extornar',       // POST
      HISTORY: '/historico'       // GET ?id=
    }
  },

  // 2. Configurações de Segurança
  SECURITY: {
    QR_VALIDATION_KEY: 'QUERMESSE2025_SECURE_KEY',
    TOKEN_EXPIRATION: 3600 // 1 hora em segundos
  },

  // 3. Definição de Roles (Papéis)
  ROLES: {
    GUEST: 'CONVIDADO',
    ENTRY_ATTENDANT: 'ATENDENTE_ENTRADA',
    BOOTH_ATTENDANT: 'ATENDENTE_BARRACA'
  },

  // 4. Tipos de QR Code
  QR_TYPES: {
    DYNAMIC: 'dinamico',
    PRE_PRINTED: 'pre_impresso'
  },

  // 5. Configuração de Ambiente
  ENVIRONMENT: 'development', // 'development' ou 'production'
  
  // 6. Configurações para Desenvolvimento
  DEV: {
    BYPASS_PHONE: '11999999999', // Now with DDD
    GUEST_DATA: {
      CREDIT: 100.00,
      PRODUCTS: [
        { nome: 'Refrigerante', preco: 5.00 },
        { nome: 'Pastel', preco: 7.00 },
        { nome: 'Bolo', preco: 4.50 }
      ]
    }
  },

  // 7. Configurações de UI
  UI: {
    QR_CODE_SIZE: 200, // px
    AUTO_REFRESH_INTERVAL: 30000 // 30 segundos
  }
};

// Permite acesso via módulos (se necessário)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONFIG;
}
