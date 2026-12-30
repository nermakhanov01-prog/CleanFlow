# Requirements Traceability — Stage 0.1L

Статусы требований приложения: NOT TESTED / DEFERRED, потому что реализация не начата.  
Статус трассировки: PASS (план покрывает обязательные требования).

Легенда релизов: A = MVP-A, B = MVP-B, C = MVP-C, F = Future, X = Explicitly excluded.

| ID | ТЗ | Релиз | Stage | Модуль | Acceptance | Tests | Status |
|---|---|---|---|---|---|---|---|
| R01 | §3.1-3 | A | 1-2 | Public Profile | slug URL, published profile from DB | e2e open profile | NOT TESTED |
| R02 | §3.4 §24 | A | 8 | Theme | light/dark/system persist, no FOUC | e2e theme reload | NOT TESTED |
| R03 | §3.5 §12-13 | A | 3 | Contacts | wa.me/t.me valid, hidden if empty | unit URL | NOT TESTED |
| R04 | §3.6 | A | 4 | Catalog | catalog from DB, not hardcoded | integration | NOT TESTED |
| R05 | §3.7 §15 | A | 4 | Portfolio | before/after, consent | e2e | NOT TESTED |
| R06 | §3.8 §16-19 | A | 5-6 | Pricing/Calculator | server Money result | vectors + unit | NOT TESTED |
| R07 | §3.9 §21-23 | A | 7 | Lead | Lead saved, no Order | integration idempotency | NOT TESTED |
| R08 | §3.10-12 | B | 10-12 | Scheduling/Employees | no double assignment | concurrency | DEFERRED |
| R09 | §3.13-15 | B | 13-15 | Checklist/Photos/QC start | private photos, checklist snapshot | integration | DEFERRED |
| R10 | §3.16-18 | C | 16-18 | CRM/Payments/Recurring | ledger append-only | integration | DEFERRED |
| R11 | §3.19-20 | C | 19 | Admin/Analytics | metrics definitions | e2e | DEFERRED |
| R12 | §3.21 | A | 1 | i18n ru/kk | no hardcoded UI strings | e2e locale | NOT TESTED |
| R13 | §3.22 | A | 1 | Tenancy | two tenants isolated | integration | NOT TESTED |
| R14 | §3.23 | A | 1/21 | Docker | compose up digest pin | build | DEFERRED |
| R15 | §8 | A | 1 | MobileProfileLayout | 440px, widths list | e2e | NOT TESTED |
| R16 | §9-10 | A | 2 | Header/Hero | data from tenant, no fake scarcity | e2e | NOT TESTED |
| R17 | §25 | A | 9 | Duration | estimate only in A | vectors | NOT TESTED |
| R18 | §26-28 | B | 10 | Scheduling | atomic crew reserve | concurrency | DEFERRED |
| R19 | §29 | B | 11 | Order SM | command transitions | unit SM | DEFERRED |
| R20 | §30-31 | B | 12 | Cleaner cabinet | own orders only | e2e/RBAC | DEFERRED |
| R21 | §32-33 | B | 13 | Checklists | version snapshot | integration | DEFERRED |
| R22 | §34 | B | 14 | Photo report | private storage | security | DEFERRED |
| R23 | §35-36 | C | 15 | QC/reviews | real order reviews | integration | DEFERRED |
| R24 | §37 | C | 16 | Recurring | idempotent occurrence | integration | DEFERRED |
| R25 | §38 | C | 17 | CRM | no cross-tenant merge | integration | DEFERRED |
| R26 | §39-40 | C | 18 | Ledger/compensation | no silent edit | financial | DEFERRED |
| R27 | §41-42 | A min / C full | 7 / 19 | Admin | A: leads only | e2e | NOT TESTED |
| R28 | §45-47 | A/B/C | 1+ | API/DB | tenant isolation | integration | NOT TESTED |
| R29 | §48-49 | C | 20 | Notify/analytics | no PII to 3rd party | review | DEFERRED |
| R30 | §50 | A/C | 1/50 | SEO/QR | noindex admin | e2e | NOT TESTED |
| R31 | §52 | A | 1+ | Security | RBAC, rate limit, audit | security | NOT TESTED |
| R32 | §53 | A | 21 | Docker prod | pg not public | compose | DEFERRED |
| R33 | §54 | A/B/C | 22 | Tests | vectors then engine | ci | NOT TESTED |
| R34 | §55 | C | 55 | Load | measured numbers | load | DEFERRED |
| R35 | §56 | C | 23 | Final audit | no false Production Ready | audit | DEFERRED |
| X01 | §3 | X | — | Accounting | excluded | n/a | NOT APPLICABLE |
| X02 | §3 | X | — | Bank auto-debit | excluded | n/a | NOT APPLICABLE |
| X03 | §3 | X | — | GPS tracking | excluded | n/a | NOT APPLICABLE |
| X04 | §3 | X | — | AI quality score | excluded | n/a | NOT APPLICABLE |
| F01 | — | F | — | Native apps | future | n/a | NOT APPLICABLE |

Расхождения Stage 0 устранены:

- Theme не дублируется: реализация только Stage 8.
- Duration остаётся Stage 9.
- `AUTH_MODE=local` снят.
- Desktop iCloud больше не рабочая директория.
- POST `/orders` не входит в MVP-A.
- Админка MVP-A ограничена заявками.

Обязательные требования ТЗ не удалялись: они либо в A/B/C, либо явно X.
