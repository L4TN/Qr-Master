# 📄 Documentação do Sistema de Gestão de Créditos para Quermesse - V2
---
## 🎯 **OBJETIVO GERAL**
Desenvolver um sistema de gestão de créditos para uma quermesse, utilizando arquitetura serverless, permitindo que participantes (convidados) façam login via leitura de QR Code (seja gerado previamente ou criado na hora), consumam créditos em barracas e que atendentes realizem operações de carga e subtração de créditos. Sistema suporta QR Codes físicos (pré-impressos) e QR Codes virtuais (criados dinamicamente).

---
## 🎯 **OBJETIVO ESPECÍFICO**
- Permitir que o **convidado** entre no sistema via **telefone** ou leitura de QR Code.
- Usar **telefone (sem DDD) + GUUID** como chave composta no DynamoDB.
- Implementar **hash de validação** para verificar autenticidade dos QR Codes.
- Armazenar **saldo de crédito** no DynamoDB.
- Permitir que **atendentes** realizem operações de **carga de crédito** (com input de valor) e **subtração de crédito** (com input fixo, conforme o produto).
- Garantir **segurança** e **integridade** dos dados via **hash criptográfico**.
- Suportar **QR Codes pré-impressos** e **QR Codes criados dinamicamente**.

---
## 📋 **REQUISITOS FUNCIONAIS**
| Requisito | Descrição |
|----------|-----------|
| RF1 | Login via telefone (sem DDD) ou leitura de QR Code |
| RF2 | Verificação de telefone na Lambda e identificação de role |
| RF3 | Geração de QR Code dinâmico para convidado (se telefone não existir) |
| RF4 | Validação de QR Code via hash de verificação |
| RF5 | Tela de QR Code do Convidado com saldo |
| RF6 | Tela de Atendente (Barraca) com valor fixo |
| RF7 | Tela de Atendente (Entrada) com valor variável e opção de extorno |
| RF8 | Subtração de crédito com validação do QR Code |
| RF9 | Adição de crédito com validação do QR Code |
| RF10 | Armazenamento de telefone, GUUID e saldo no DynamoDB |
| RF11 | Histórico de transações |
| RF12 | Pré-cadastro de atendentes com seus cargos |
| RF13 | Identificação automática de role (Convidado vs Atendente) |
| RF14 | Recovery de QR Code para convidados via telefone |
| RF15 | Pré-cadastro de atendentes com telefone (com DDD), nome e cargo |
| RF16 | Identificação automática de role baseada na consulta do telefone |

---

## 📋 **REQUISITOS NÃO FUNCIONAIS**
| Requisito | Descrição |
|----------|-----------|
| RN1 | Segurança: Autenticação via hash criptográfico |
| RN2 | Escalabilidade: Usar Lambda para escalar automaticamente |
| RN3 | Integração: Facilidade de integração com DynamoDB |
| RN4 | Usabilidade: Interface amigável para atendentes e convidados |
| RN5 | Validação: Hash de verificação para QR Codes |

---
## 🗃️ **Estrutura do Banco de Dados**

### **Tabela: Tb_Roles (Domínio)**
{
  "Id": "ROLE001", // PK
  "Nome_Role": "CONVIDADO",
  "Descricao": "Participante da quermesse"
}

### **Tabela: Tb_Atendentes**
{
  "Id": "GUUID456DEF", // PK
  "Telefone": "11987654321", // COM DDD para diferenciação
  "Nome": "João Silva",
  "Cargo": "ATENDENTE_ENTRADA", // "ATENDENTE_ENTRADA" ou "ATENDENTE_BARRACA"
  "Produtos": ["refrigerante", "pastel"], // Para atendentes de barraca
  "Dt_Cadastro": "2025-05-29T08:00:00Z",
  "Role_Id": "ROLE002"
}

### **Tabela: Tb_Convidados**
{
  "Id": "94162-8817-GUUID123ABC", // PK: {telefone_sem_ddd}-{GUUID}
  "Telefone": "941628817", // SEM DDD
  "Guuid": "GUUID123ABC",
  "Saldo_Atual": 50.00,
  "Dt_Criacao": "2025-05-29T10:30:00Z",
  "Tipo_Qrcode": "dinamico", // "pre_impresso" ou "dinamico"
  "Hash_Validacao": "sha256_hash_aqui",
  "Role_Id": "ROLE001"
}

### **Tabela: Tb_Transacao_Historico**
{
  "Id": "HIST789GHI", // PK
  "Convidado_Id": "94162-8817-GUUID123ABC", // FK para Tb_Convidados
  "Telefone": "941628817",
  "Saldo_Anterior": 30.00,
  "Saldo_Atual": 28.00,
  "Valor_Transacao": -2.00,
  "Produto": "refrigerante",
  "Tipo_Operacao": "debito", // "credito", "debito", "extorno"
  "Atendente_Id": "GUUID456DEF", // FK para Tb_Atendentes
  "Dt_Transacao": "2025-05-29T14:15:00Z"
}

## 🧩 **Arquitetura do Sistema**

### 1. **Frontend (HTML + JS)**
- Interface para escaneamento de QR Code.
- Interface para input de telefone.
- Exibição de tela de convidado ou atendente.
- Envia dados para a Lambda via API REST.

### 2. **Lambda (Python)**
- Recebe telefone ou dados do QR Code do frontend.
- Consulta ou atualiza o DynamoDB.
- Gera GUUID com hash criptográfico.
- Valida autenticidade dos QR Codes.
- Retorna dados para o frontend.

### 3. **DynamoDB**
- Armazena dados conforme estruturas definidas acima.

---
## 🔐 **Sistema de Hash e GUUID**

### **Geração do GUUID**
```python
import hashlib
import time

def gerar_guuid(telefone):
    """
    Gera GUUID baseado em telefone + timestamp + salt
    """
    timestamp = str(int(time.time()))
    salt = "QUERMESSE2025"
    base_string = f"{telefone}{timestamp}{salt}"
    
    hash_obj = hashlib.sha256(base_string.encode())
    guuid = hash_obj.hexdigest()[:12].upper()  # Primeiros 12 caracteres
    return guuid

def gerar_hash_validacao(telefone, guuid):
    """
    Gera hash de validação para verificar autenticidade do QR Code
    """
    validation_string = f"{telefone}-{guuid}-VALIDATION_KEY"
    hash_obj = hashlib.sha256(validation_string.encode())
    return hash_obj.hexdigest()
```

### **Validação de QR Code**
```python
def validar_qrcode(qrcode_data):
    """
    Valida se QR Code é autêntico
    """
    try:
        # QR Code contém: telefone-guuid-hash_validacao
        telefone, guuid, hash_recebido = qrcode_data.split('-', 2)
        hash_esperado = gerar_hash_validacao(telefone, guuid)
        return hash_recebido == hash_esperado
    except:
        return False
```

---
## 🧩 **Fluxos de Funcionalidades**

### 🔁 **Fluxo 1: Login por Telefone**

1. **Usuário** acessa o sistema e digita o telefone.
2. **Frontend** envia o telefone para a Lambda via `GET /usuario?telefone=XXX`.
3. **Lambda** verifica primeiro na **Tb_Atendentes** se o telefone existe (com DDD).
4. **Se encontrar na Tb_Atendentes:**
   - Identifica como **ATENDENTE** e retorna o cargo (**ENTRADA** ou **BARRACA**).
   - **Frontend** redireciona para a tela de scanner apropriada.
5. **Se NÃO encontrar na Tb_Atendentes:**
   - Identifica como **CONVIDADO**.
   - Busca na **Tb_Convidados** por registros com prefixo `telefone-*` (sem DDD).
   - **Se encontrar:**
     - Retorna dados do QR Code existente e saldo atual.
     - **Frontend** exibe o QR Code do convidado com saldo.
   - **Se não encontrar:**
     - Gera novo UUID e hash de validação.
     - Cria novo registro na **Tb_Convidados** com saldo inicial 0.
     - Retorna novo QR Code.
     - **Frontend** exibe o QR Code do convidado.


### 🔁 **Fluxo 2: Login por Escaneamento de QR Code (Atendente)**
1. **Atendente** escaneia QR Code do convidado.
2. **Frontend** valida hash do QR Code localmente.
3. **Se válido:**
   - Envia dados para Lambda via `GET /qrcode?id=telefone-guuid`.
   - Lambda retorna dados do convidado e saldo.
   - Frontend exibe tela de atendente apropriada.
4. **Se inválido:**
   - Frontend exibe erro de QR Code inválido.

### 🔁 **Fluxo 3: Carga de Crédito (Atendente Entrada)**
1. **Atendente Entrada** escaneia QR Code e insere valor.
2. **Frontend** envia dados via `POST /creditar`.
3. **Lambda** atualiza saldo no DynamoDB.
4. **Lambda** registra transação no histórico.
5. **Lambda** retorna sucesso com novo saldo.
6. **Frontend** exibe confirmação.

### 🔁 **Fluxo 4: Extorno de Crédito (Atendente Entrada)**
1. **Atendente Entrada** escaneia QR Code e seleciona "Extorno".
2. **Frontend** envia dados via `POST /extornar`.
3. **Lambda** zera saldo no DynamoDB.
4. **Lambda** registra extorno no histórico.
5. **Frontend** exibe confirmação.

### 🔁 **Fluxo 5: Débito de Crédito (Atendente Barraca)**
1. **Atendente Barraca** escaneia QR Code e seleciona produto.
2. **Frontend** envia dados via `POST /debitar`.
3. **Lambda** verifica se há saldo suficiente.
4. **Se há saldo:**
   - Debita valor do produto.
   - Registra transação no histórico.
   - Retorna sucesso com novo saldo.
5. **Se não há saldo:**
   - Retorna erro de saldo insuficiente.

---
## 🧩 **Exemplo de Código Lambda (Python)**

## 🧩 **Exemplo de Código Lambda (Python)**

```python
import boto3
import json
import hashlib
import time
from decimal import Decimal

dynamodb = boto3.resource('dynamodb')
table_roles = dynamodb.Table('Tb_Roles')
table_atendentes = dynamodb.Table('Tb_Atendentes')
table_convidados = dynamodb.Table('Tb_Convidados')
table_historico = dynamodb.Table('Tb_Transacao_Historico')

def gerar_guuid(telefone):
    timestamp = str(int(time.time()))
    salt = "QUERMESSE2025"
    base_string = f"{telefone}{timestamp}{salt}"
    hash_obj = hashlib.sha256(base_string.encode())
    return hash_obj.hexdigest()[:12].upper()

def gerar_hash_validacao(telefone, guuid):
    validation_string = f"{telefone}-{guuid}-VALIDATION_KEY"
    hash_obj = hashlib.sha256(validation_string.encode())
    return hash_obj.hexdigest()

def lambda_handler(event, context):
    path = event.get('path', '')
    method = event.get('httpMethod', '')
    
    if path == '/usuario' and method == 'GET':
        return handle_get_usuario(event)
    elif path == '/creditar' and method == 'POST':
        return handle_creditar(event)
    elif path == '/debitar' and method == 'POST':
        return handle_debitar(event)
    elif path == '/extornar' and method == 'POST':
        return handle_extornar(event)
    
    return {
        'statusCode': 404,
        'body': json.dumps({'error': 'Endpoint não encontrado'})
    }

def handle_get_usuario(event):
    telefone = event['queryStringParameters']['telefone']
    
    # Primeiro verifica se é atendente (telefone COM DDD)
    if len(telefone) >= 10:  # Telefone com DDD
        response_atendente = table_atendentes.scan(
            FilterExpression='Telefone = :telefone',
            ExpressionAttributeValues={':telefone': telefone}
        )
        
        if response_atendente['Items']:
            atendente = response_atendente['Items'][0]
            return {
                'statusCode': 200,
                'body': json.dumps({
                    'tipo': 'ATENDENTE',
                    'cargo': atendente['Cargo'],
                    'nome': atendente['Nome'],
                    'atendente_id': atendente['Id']
                })
            }
    
    # Se não é atendente, trata como convidado (telefone SEM DDD)
    telefone_sem_ddd = telefone[-9:] if len(telefone) > 9 else telefone
    
    # Busca na Tb_Convidados
    response = table_convidados.scan(
        FilterExpression='begins_with(Id, :telefone)',
        ExpressionAttributeValues={':telefone': f"{telefone_sem_ddd}-"}
    )
    
    if response['Items']:
        # Convidado existe
        item = response['Items'][0]
        return {
            'statusCode': 200,
            'body': json.dumps({
                'tipo': 'CONVIDADO',
                'telefone': item['Telefone'],
                'guuid': item['Guuid'],
                'saldo': float(item['Saldo_Atual']),
                'qr_code': f"{item['Telefone']}-{item['Guuid']}-{item['Hash_Validacao']}",
                'existe': True
            })
        }
    else:
        # Criar novo convidado
        guuid = gerar_guuid(telefone_sem_ddd)
        hash_validacao = gerar_hash_validacao(telefone_sem_ddd, guuid)
        id_completo = f"{telefone_sem_ddd}-{guuid}"
        
        table_convidados.put_item(Item={
            'Id': id_completo,
            'Telefone': telefone_sem_ddd,
            'Guuid': guuid,
            'Saldo_Atual': Decimal('0.00'),
            'Dt_Criacao': str(int(time.time())),
            'Tipo_Qrcode': 'dinamico',
            'Hash_Validacao': hash_validacao,
            'Role_Id': 'ROLE001'
        })
        
        return {
            'statusCode': 200,
            'body': json.dumps({
                'tipo': 'CONVIDADO',
                'telefone': telefone_sem_ddd,
                'guuid': guuid,
                'saldo': 0.00,
                'qr_code': f"{telefone_sem_ddd}-{guuid}-{hash_validacao}",
                'existe': False
            })
        }

def handle_creditar(event):
    body = json.loads(event['body'])
    qrcode_id = body['qrcode_id']
    valor = Decimal(str(body['valor']))
    atendente_id = body.get('atendente_id', 'SISTEMA')
    
    # Busca registro atual
    response = table_convidados.get_item(Key={'Id': qrcode_id})
    item = response['Item']
    
    saldo_anterior = item['Saldo_Atual']
    novo_saldo = saldo_anterior + valor
    
    # Atualiza saldo
    table_convidados.update_item(
        Key={'Id': qrcode_id},
        UpdateExpression='SET Saldo_Atual = :novo_saldo',
        ExpressionAttributeValues={':novo_saldo': novo_saldo}
    )
    
    # Registra no histórico
    table_historico.put_item(Item={
        'Id': f"HIST{int(time.time())}",
        'Convidado_Id': qrcode_id,
        'Telefone': item['Telefone'],
        'Saldo_Anterior': saldo_anterior,
        'Saldo_Atual': novo_saldo,
        'Valor_Transacao': valor,
        'Produto': 'CREDITO',
        'Tipo_Operacao': 'credito',
        'Atendente_Id': atendente_id,
        'Dt_Transacao': str(int(time.time()))
    })
    
    return {
        'statusCode': 200,
        'body': json.dumps({
            'sucesso': True,
            'novo_saldo': float(novo_saldo)
        })
    }

def handle_debitar(event):
    body = json.loads(event['body'])
    qrcode_id = body['qrcode_id']
    valor = Decimal(str(body['valor']))
    produto = body.get('produto', 'PRODUTO')
    atendente_id = body.get('atendente_id', 'SISTEMA')
    
    # Busca registro atual
    response = table_convidados.get_item(Key={'Id': qrcode_id})
    item = response['Item']
    
    saldo_anterior = item['Saldo_Atual']
    
    # Verifica se há saldo suficiente
    if saldo_anterior < valor:
        return {
            'statusCode': 400,
            'body': json.dumps({
                'erro': 'Saldo insuficiente',
                'saldo_atual': float(saldo_anterior)
            })
        }
    
    novo_saldo = saldo_anterior - valor
    
    # Atualiza saldo
    table_convidados.update_item(
        Key={'Id': qrcode_id},
        UpdateExpression='SET Saldo_Atual = :novo_saldo',
        ExpressionAttributeValues={':novo_saldo': novo_saldo}
    )
    
    # Registra no histórico
    table_historico.put_item(Item={
        'Id': f"HIST{int(time.time())}",
        'Convidado_Id': qrcode_id,
        'Telefone': item['Telefone'],
        'Saldo_Anterior': saldo_anterior,
        'Saldo_Atual': novo_saldo,
        'Valor_Transacao': -valor,
        'Produto': produto,
        'Tipo_Operacao': 'debito',
        'Atendente_Id': atendente_id,
        'Dt_Transacao': str(int(time.time()))
    })
    
    return {
        'statusCode': 200,
        'body': json.dumps({
            'sucesso': True,
            'novo_saldo': float(novo_saldo)
        })
    }

def handle_extornar(event):
    body = json.loads(event['body'])
    qrcode_id = body['qrcode_id']
    atendente_id = body.get('atendente_id', 'SISTEMA')
    
    # Busca registro atual
    response = table_convidados.get_item(Key={'Id': qrcode_id})
    item = response['Item']
    
    saldo_anterior = item['Saldo_Atual']
    valor_extorno = -saldo_anterior  # Valor negativo do saldo atual
    
    # Zera o saldo
    table_convidados.update_item(
        Key={'Id': qrcode_id},
        UpdateExpression='SET Saldo_Atual = :zero',
        ExpressionAttributeValues={':zero': Decimal('0.00')}
    )
    
    # Registra no histórico
    table_historico.put_item(Item={
        'Id': f"HIST{int(time.time())}",
        'Convidado_Id': qrcode_id,
        'Telefone': item['Telefone'],
        'Saldo_Anterior': saldo_anterior,
        'Saldo_Atual': Decimal('0.00'),
        'Valor_Transacao': valor_extorno,
        'Produto': 'EXTORNO',
        'Tipo_Operacao': 'extorno',
        'Atendente_Id': atendente_id,
        'Dt_Transacao': str(int(time.time()))
    })
    
    return {
        'statusCode': 200,
        'body': json.dumps({
            'sucesso': True,
            'novo_saldo': 0.00,
            'valor_extornado': float(saldo_anterior)
        })
    }
```

---
## 🧩 **Diferenças entre QR Codes Pré-impressos e Dinâmicos**

| Aspecto | QR Code Pré-impresso | QR Code Dinâmico |
|---------|---------------------|------------------|
| **Criação** | Gerado em lote antes do evento | Gerado no momento do primeiro acesso |
| **Campo tipo_qrcode** | "pre_impresso" | "dinamico" |
| **Distribuição** | Entregue fisicamente aos convidados | Mostrado na tela do dispositivo |
| **Validação** | Mesmo sistema de hash | Mesmo sistema de hash |
| **Funcionalidade** | Idêntica | Idêntica |

---
## 🧩 **Benefícios da Nova Arquitetura**

| Benefício | Descrição |
|----------|-----------|
| **Segurança Aprimorada** | Hash de validação impede QR Codes falsificados |
| **Flexibilidade** | Suporte a QR Codes físicos e digitais |
| **Rastreabilidade** | Histórico completo de todas as transações |
| **Escalabilidade** | Sistema serverless escala automaticamente |
| **Facilidade de Uso** | Login por telefone para recuperar QR Code |

---
## 📊 **Diagramas do Sistema**

### **Diagrama de Sequência - Fluxos Principais**

```mermaid
sequenceDiagram
    participant C as Convidado
    participant F as Frontend
    participant L as Lambda Backend
    participant DB as DynamoDB
    participant AE as Atendente Entrada
    participant AB as Atendente Barraca
    
    Note over C,AB: Fluxo 1 - Login do Convidado por Telefone
    C->>F: Acessa app e digita telefone (sem DDD)
    F->>L: GET /usuario?telefone=94162-8817
    L->>DB: Busca registros com prefixo "94162-8817-*"
    
    alt Telefone não existe no sistema
        L->>L: Gera novo GUUID + hash validação
        L->>DB: Cria registro {telefone-GUUID, saldo=0}
        L-->>F: Retorna novo QR Code + dados
        F-->>C: Exibe QR Code criado dinamicamente
    else Telefone já existe
        L-->>F: Retorna QR Code existente + saldo atual
        F-->>C: Exibe QR Code com saldo atualizado
    end
    
    Note over C,AB: Fluxo 2 - Atendente Entrada Adiciona Crédito
    AE->>F: Escaneia QR Code do convidado
    F->>F: Valida hash do QR Code localmente
    AE->>F: Digita valor a ser creditado
    F->>L: POST /creditar {qrcode_id, valor, atendente_id}
    L->>DB: Tb_QrCode: Atualiza saldo += valor
    L->>DB: Tb_QrCode_Historico: Registra transação
    L-->>F: Retorna sucesso + novo saldo
    F-->>AE: Confirmação: "Crédito adicionado! Saldo: R$ XX,XX"
    
    Note over C,AB: Fluxo 3 - Atendente Entrada Extorna Crédito
    AE->>F: Escaneia QR Code + seleciona "Extornar"
    F->>L: POST /extornar {qrcode_id, atendente_id}
    L->>DB: Tb_QrCode: Define saldo = 0
    L->>DB: Tb_QrCode_Historico: Registra extorno
    L-->>F: Confirmação de extorno
    F-->>AE: "Saldo zerado com sucesso!"
    
    Note over C,AB: Fluxo 4 - Atendente Barraca Debita Crédito
    AB->>F: Escaneia QR Code do convidado
    F->>F: Valida hash do QR Code
    AB->>F: Seleciona produto (valor fixo)
    F->>L: POST /debitar {qrcode_id, valor, produto, atendente_id}
    L->>DB: Tb_QrCode: Verifica se saldo >= valor
    
    alt Saldo suficiente
        L->>DB: Tb_QrCode: Atualiza saldo -= valor
        L->>DB: Tb_QrCode_Historico: Registra compra
        L-->>F: Sucesso + novo saldo
        F-->>AB: "Compra realizada! Saldo restante: R$ XX,XX"
    else Saldo insuficiente
        L-->>F: Erro "Saldo insuficiente"
        F-->>AB: "Erro: Saldo insuficiente para esta compra"
    end
    
    Note over C,AB: Fluxo 5 - Validação de QR Code
    F->>F: Recebe dados do QR: telefone-GUUID-hash
    F->>F: Gera hash esperado = SHA256(telefone-GUUID-KEY)
    F->>F: Compara hash recebido com esperado
    
    alt Hash válido
        F->>L: Prossegue com operação
    else Hash inválido
        F->>F: Bloqueia operação
        F-->>AE: "QR Code inválido ou falsificado"
    end
```

### **Diagrama de Entidade-Relacionamento**

```mermaid
erDiagram
    TB_ROLES ||--o{ TB_CONVIDADOS : "define tipo"
    TB_ROLES ||--o{ TB_ATENDENTES : "define tipo"
    TB_CONVIDADOS ||--o{ TB_TRANSACAO_HISTORICO : "gera transações"
    TB_ATENDENTES ||--o{ TB_TRANSACAO_HISTORICO : "realiza operações"
    
    TB_ROLES {
        string Id PK "ROLE001, ROLE002, ROLE003"
        string Nome_Role "CONVIDADO, ATENDENTE_ENTRADA, ATENDENTE_BARRACA"
        string Descricao "Descrição do papel"
    }
    
    TB_CONVIDADOS {
        string Id PK "telefone-GUUID"
        string Telefone "sem DDD"
        string Guuid "12 chars hash"
        decimal Saldo_Atual "valor atual"
        timestamp Dt_Criacao "data criação"
        string Tipo_Qrcode "pre_impresso ou dinamico"
        string Hash_Validacao "para verificação"
        string Role_Id FK "referencia TB_ROLES"
    }
    
    TB_ATENDENTES {
        string Id PK "GUUID"
        string Telefone "com DDD"
        string Nome "nome completo"
        string Cargo "ATENDENTE_ENTRADA ou ATENDENTE_BARRACA"
        array Produtos "lista produtos barraca"
        timestamp Dt_Cadastro "data cadastro"
        string Role_Id FK "referencia TB_ROLES"
    }
    
    TB_TRANSACAO_HISTORICO {
        string Id PK "HIST + timestamp"
        string Convidado_Id FK "referencia TB_CONVIDADOS"
        string Telefone "sem DDD"
        decimal Saldo_Anterior "valor antes"
        decimal Saldo_Atual "valor depois"
        decimal Valor_Transacao "valor operação"
        string Produto "nome produto"
        string Tipo_Operacao "credito/debito/extorno"
        string Atendente_Id FK "referencia TB_ATENDENTES"
        timestamp Dt_Transacao "momento operação"
    }
```

# 📁 Estrutura do Projeto Frontend - Sistema Quermesse

```
sistema-quermesse-frontend/
│
├── 📄 index.html                    # Tela de login principal
├── 📄 convidado.html               # Tela do convidado (saldo/QR Code)
├── 📄 scanner-entrada.html         # Tela scanner atendente entrada
├── 📄 scanner-barraca.html         # Tela scanner atendente barraca
│
├── 📁 css/
│   ├── style.css                   # Estilos globais
│   ├── login.css                   # Estilos específicos do login
│   ├── convidado.css              # Estilos da tela do convidado
│   └── scanner.css                # Estilos das telas de scanner
│
├── 📁 js/
│   ├── config.js                  # Configurações da API
│   ├── utils.js                   # Funções utilitárias
│   ├── qrcode-generator.js        # Geração de QR Code
│   ├── login.js                   # Lógica da tela de login
│   ├── convidado.js              # Lógica da tela do convidado
│   ├── scanner-entrada.js         # Lógica scanner entrada
│   └── scanner-barraca.js         # Lógica scanner barraca
│
├── 📁 assets/
│   ├── 📁 icons/
│   │   ├── qr-code.svg
│   │   ├── wallet.svg
│   │   └── scan.svg
│   └── 📁 images/
│       └── logo-quermesse.png
│
└── 📄 README.md                   # Documentação do frontend
```

## 🎯 **Fluxo de Navegação**

```mermaid
graph TD
    A[index.html - Login] --> B{Verifica Telefone}
    B -->|Atendente| C[scanner-entrada.html]
    B -->|Atendente| D[scanner-barraca.html]
    B -->|Convidado Existente| E[convidado.html - Recovery]
    B -->|Convidado Novo| F[convidado.html - Novo QR]
    
    C --> G[Operações de Crédito]
    D --> H[Operações de Débito]
    E --> I[Exibe QR + Saldo]
    F --> J[Cria QR + Saldo Zero]
```

## 📱 **Descrição das Telas**

| Tela | Função | Usuários |
|------|--------|----------|
| **index.html** | Login via telefone | Todos |
| **convidado.html** | Exibe QR Code e saldo | Convidados |
| **scanner-entrada.html** | Scanner + operações de crédito | Atendentes Entrada |
| **scanner-barraca.html** | Scanner + operações de débito | Atendentes Barraca |

## 🔧 **Funcionalidades por Arquivo JS**

### **config.js**
- URL da API Lambda
- Configurações de timeout
- Chaves de validação

### **utils.js**
- Validação de telefone
- Formatação de valores
- Geração de GUUID
- Validação de hash

### **login.js**
- Captura input telefone
- Consulta API para verificar role
- Redirecionamento baseado em role

### **convidado.js**
- Geração/exibição de QR Code
- Consulta de saldo
- Atualização automática

### **scanner-entrada.js**
- Scanner de QR Code
- Operações de crédito
- Operações de extorno

### **scanner-barraca.js**
- Scanner de QR Code
- Operações de débito
- Seleção de produtos

---
## 🎯 **Resumo das Principais Mudanças**

✅ **Chave primária:** `{telefone_sem_ddd}-{GUUID}` em vez de CPF  
✅ **Sistema de hash:** Validação de autenticidade dos QR Codes  
✅ **Telefone como identificador:** Login por telefone para recuperar QR Code  
✅ **Suporte duplo:** QR Codes pré-impressos e dinâmicos  
✅ **Histórico completo:** Rastreamento de todas as transações  
✅ **Segurança aprimorada:** Hash de validação impede fraudes  
✅ **Extorno de créditos:** Opção para zerar saldo quando necessário
