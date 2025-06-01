// config.js - Versão Completa

const CONFIG = {
  // 1. Configurações da API
  API: {
    BASE_URL: 'https://zzd8t3bzai.execute-api.us-east-1.amazonaws.com',
    TIMEOUT: 15000, // 15 segundos
    API_KEY: '123456',
    ENDPOINTS: {
      USER: '/consultar',         // GET ?telefone=
      CREDIT: '/creditar',        // POST
      DEBIT: '/debitar',          // POST
      REFUND: '/estornar'         // POST
    }
  },

  // 2. Configurações de Segurança
  SECURITY: {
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
