const CONFIG = {
  // 1. API Configuration
  API: {
    BASE_URL: ' https://zzd8t3bzai.execute-api.us-east-1.amazonaws.com',
    TIMEOUT: 15000, // 15 seconds
    API_KEY: '123456',
    ENDPOINTS: {
      USER: '/usuario',         // GET ?telefone=
      CREDIT: '/creditar',        // POST
      DEBIT: '/debitar',          // POST
      REFUND: '/estornar'         // POST
    }
  },

  // 2. Security Configuration
  SECURITY: {
    TOKEN_EXPIRATION: 3600 // 1 hour in seconds
  },

  // 3. Role Definitions
  ROLES: {
    GUEST: 'CONVIDADO',
    ENTRY_ATTENDANT: 'ATENDENTE_BILHETERIA',
    BOOTH_ATTENDANT: 'ATENDENTE_VENDA',
    BOOTH_NO_EXIST: 'NAO-IDENTIFICADO'
  },

  // 4. QR Code Types
  QR_TYPES: {
    DYNAMIC: 'dinamico',
    PRE_PRINTED: 'pre_impresso'
  },

  // 5. Environment Configuration
  ENVIRONMENT: 'development', // 'development' or 'production'
  
  // 6. Development Settings
  DEV: {
    BYPASS_PHONE: '11999999999', // Now with area code
    GUEST_DATA: {
      CREDIT: 100.00,
      PRODUCTS: [
        { nome: 'Refrigerante', preco: 5.00 },
        { nome: 'Pastel', preco: 7.00 },
        { nome: 'Bolo', preco: 4.50 }
      ]
    }
  },

  // 7. UI Configuration
  UI: {
    QR_CODE_SIZE: 200, // px
    AUTO_REFRESH_INTERVAL: 30000 // 30 seconds
  }
};

export { CONFIG };
