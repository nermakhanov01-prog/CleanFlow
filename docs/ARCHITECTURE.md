# Architecture — CleanFlow

Канонический workspace: `/Users/a/Developer/Projects/CleanFlow`.

Модульный монолит Next.js App Router + PostgreSQL. Компании подключаются tenant-конфигурацией.

Application implementation: **NOT STARTED**.

## Слои

HTTP/UI → services → repositories → PostgreSQL.  
Pricing/Duration — чистые движки, итог только на backend.  
Tenant публично = slug. Tenant защищённо = membership.

## Auth

См. `AUTH_INTEGRATION_CONTRACT.md`. Режимы `mock` / `dev_stub` / `auth_service`. Production только `auth_service`.

## MVP-A persist

См. `MVP_A_SCOPE.md`. Lead + optional Quote. Order нет.

## Деньги и время

`PRICING_RULES.md`, `DURATION_RULES.md`. Scheduling — `SCHEDULING_RULES.md` (MVP-B).

## API MVP-A

```text
GET  /api/v1/public/{slug}/profile
GET  /api/v1/public/{slug}/services
GET  /api/v1/public/{slug}/portfolio
POST /api/v1/public/{slug}/quotes
POST /api/v1/public/{slug}/availability
POST /api/v1/public/{slug}/leads
POST /api/v1/public/{slug}/events

GET  /api/v1/admin/leads
GET  /api/v1/admin/leads/{id}
POST /api/v1/admin/leads/{id}/status
POST /api/v1/admin/leads/{id}/notes

GET  /api/health/live
GET  /api/health/ready
```

`POST /public/{slug}/orders` — MVP-B.

## Runtime

Docker only. Digest pin: `RUNTIME_LOCK.md`. Ports 3060 / 5438.

## Релизы

MVP-A визитка/калькулятор/заявки. MVP-B заказы/календарь/клинер. MVP-C финансы/QC/регулярность. Stage 1 не начат.
