# Qr-Master

**Cashless credit ledger for events — serverless, QR-native, guest-anonymous.**

Guests enter with a phone number or a QR code, see their balance and spend it at stalls. Attendants load, debit and reverse credits. Every mutation is written to an append-only transaction history in DynamoDB.

## Problem

At festivals and community events, cash and wristbands create reconciliation overhead and keep personal data on site. Qr-Master replaces them with a QR token derived from a phone number, storing **no guest name, e-mail or document**. It supports both **pre-printed QR codes** and **codes generated on first access**, with identical validation, so low-connectivity venues still work.

## Architecture

```
Browser SPA  --REST-->  API Gateway  -->  Lambda (Python / boto3)  -->  DynamoDB
```

| Layer | Implementation |
|---|---|
| Client | Static HTML + vanilla JS: `index`, `convidado`, `scanner-entrada`, `scanner-barraca` |
| API | API Gateway → one Python Lambda router: `/usuario`, `/creditar`, `/debitar`, `/extornar` |
| Storage | DynamoDB: `Tb_Roles`, `Tb_Atendentes`, `Tb_Convidados`, `Tb_Transacao_Historico` |
| Identity | Composite key `telefone_sem_ddd-GUUID`; role resolved by phone lookup |

| Table | Key | Purpose |
|---|---|---|
| `Tb_Roles` | `Id` | `CONVIDADO` / `ATENDENTE_ENTRADA` / `ATENDENTE_BARRACA` |
| `Tb_Atendentes` | `Id` (GUUID) | Pre-registered staff: phone with DDD, name, cargo, allowed products |
| `Tb_Convidados` | `Id` = `{phone}-{GUUID}` | Balance, QR type, validation hash, role |
| `Tb_Transacao_Historico` | `Id` = `HIST{timestamp}` | `saldo_anterior` → `saldo_atual`, valor, tipo, atendente, timestamp |

No servers to provision: Lambda scales with event traffic and DynamoDB carries the ledger.

## Zero-PII & integrity

Guest records hold **no name, e-mail or document** — only the phone number **without DDD** and a token. Attendant records are the only ones with names, and they are pre-registered staff with a defined role.

The QR payload is `telefone-GUUID-hash`. The hash is SHA-256 over `telefone-GUUID-secret`; the client recomputes it and rejects altered or forged codes before a mutation reaches the backend. The GUUID is a truncated SHA-256 of `phone + timestamp + salt`, producing a stable, non-sequential identifier instead of exposing the phone number in the QR.

```mermaid
flowchart LR
    P[Phone without DDD] --> G[SHA-256 phone+ts+salt] --> I[GUUID]
    I --> K[Id = phone-GUUID]
    I --> H[SHA-256 phone-GUUID-secret]
    K --> Q[QR payload: phone-GUUID-hash]
    H --> Q
```

## Credit / debit flow

1. **Login** — `GET /usuario?telefone=...` checks `Tb_Atendentes` first (phone with DDD → staff role). Otherwise it looks up `Tb_Convidados` by `telefone-*` prefix and recovers the existing QR and balance, or creates a new guest with zero balance.
2. **Credit** — entry attendant scans a QR and enters an amount → `POST /creditar`. Lambda reads the balance, increments it and appends a `credito` event.
3. **Debit** — stall attendant scans a QR and picks a fixed-price product → `POST /debitar`. Lambda rejects when `saldo < valor`; otherwise it decrements and appends a `debito` event.
4. **Reversal** — `POST /extornar` zeroes the balance and appends an `extorno` event carrying the previous value.
5. **Audit** — every mutation records `saldo_anterior`, `saldo_atual`, `valor_transacao`, `tipo_operacao`, `atendente_id` and `dt_transacao`.

```mermaid
sequenceDiagram
    participant C as Convidado
    participant AE as Atendente (Entrada)
    participant AB as Atendente (Barraca)
    participant L as Lambda
    participant DB as DynamoDB
    C->>L: GET /usuario?telefone
    L->>DB: lookup atendente / convidado
    DB-->>C: QR + saldo
    AE->>L: POST /creditar {qrcode_id, valor}
    L->>DB: saldo += valor + evento credito
    AB->>L: POST /debitar {qrcode_id, produto}
    L->>DB: valida saldo, saldo -= valor + evento debito
```

## Stack

`Python` · `boto3` · `AWS Lambda` · `API Gateway` · `DynamoDB` · `HTML` · `CSS` · `JavaScript`

## Next steps

- Replace the client-side shared secret with server-side HMAC verification.
- Use DynamoDB conditional updates for atomic balance changes under concurrent stalls.
- Add idempotency keys to `creditar` and `debitar` so retries cannot double-apply a transaction.
