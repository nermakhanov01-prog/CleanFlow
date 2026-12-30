# Lifecycle Contracts — Stage 0.1J

Универсальный PATCH статуса без state machine запрещён. Каждый переход — отдельная команда.

MVP-A использует только Lead lifecycle. Order/Assignment/Payment/Quality — MVP-B/C.

## 1. Lead lifecycle (MVP-A)

Статусы: `NEW | CONTACTED | QUALIFIED | CONVERTED | REJECTED | CLOSED`

| Source | Target | Actor | Permission | Preconditions | Transaction | Side effects | Audit | Error |
|---|---|---|---|---|---|---|---|---|
| — | NEW | public visitor | none | valid name/phone/consent, rate limit, idempotency | insert lead + history | optional customer upsert | `lead_created` | `LEAD_VALIDATION_FAILED` |
| NEW | CONTACTED | OWNER/MANAGER | `lead.manage` | same tenant | update + history | note optional | `lead_contacted` | `LEAD_STATE_INVALID` |
| NEW/CONTACTED | QUALIFIED | OWNER/MANAGER | `lead.manage` | same tenant | update + history | | `lead_qualified` | `LEAD_STATE_INVALID` |
| QUALIFIED | CONVERTED | OWNER/MANAGER | `order.create` | MVP-B, quote/price agreed | insert order + lead converted | one order default | `lead_converted` | `LEAD_ALREADY_CONVERTED` |
| NEW/CONTACTED/QUALIFIED | REJECTED | OWNER/MANAGER | `lead.manage` | reason | update + history | | `lead_rejected` | `LEAD_STATE_INVALID` |
| CONTACTED/QUALIFIED/REJECTED | CLOSED | OWNER/MANAGER | `lead.manage` | | update + history | | `lead_closed` | `LEAD_STATE_INVALID` |

Повтор `NEW → CONVERTED` напрямую запрещён.

## 2. Order lifecycle (MVP-B)

Статусы ТЗ сохранены.

| Source | Target | Actor | Permission | Preconditions | Side effects | Audit | Error |
|---|---|---|---|---|---|---|---|
| — | REQUESTED | manager convert | `order.create` | Lead QUALIFIED | snapshot lead | `order_requested` | `LEAD_ALREADY_CONVERTED` |
| REQUESTED | QUOTED | OWNER/MANAGER | `order.quote` | valid quote/snapshot | store agreed amount | `order_quoted` | `QUOTE_EXPIRED` |
| REQUESTED/QUOTED | CONFIRMED | OWNER/MANAGER or instant booking backend | `order.confirm` | agreed amount + slot | | `order_confirmed` | `ORDER_CONFIRM_PRECONDITION` |
| CONFIRMED | ASSIGNED | OWNER/MANAGER/TEAM_LEADER | `order.assign` | full crew reserved | allocations ACTIVE | `order_assigned` | `ASSIGNMENT_CONFLICT` |
| ASSIGNED | EN_ROUTE | assigned cleaner | `order.execute` | assignment ACCEPTED, service requires travel | | `order_en_route` | `ASSIGNMENT_NOT_ACCEPTED` |
| ASSIGNED | ARRIVED | assigned cleaner | `order.execute` | `requiresTravel=false` | skip EN_ROUTE | `order_arrived` | `TRAVEL_STATUS_REQUIRED` |
| EN_ROUTE | ARRIVED | assigned cleaner | `order.execute` | | | `order_arrived` | `ORDER_STATE_INVALID` |
| ARRIVED | IN_PROGRESS | assigned cleaner | `order.execute` | | | `cleaning_started` | `ORDER_STATE_INVALID` |
| IN_PROGRESS | QUALITY_REVIEW | assigned cleaner | `order.execute` | mandatory checklist closed/escalated | | `order_quality_review` | `CHECKLIST_INCOMPLETE` |
| QUALITY_REVIEW | COMPLETED | QC/MANAGER/OWNER | `quality.review` | quality APPROVED | | `quality_approved` | `QUALITY_NOT_APPROVED` |
| QUALITY_REVIEW | REWORK_REQUIRED | QC/MANAGER/OWNER | `quality.review` | issues recorded | rework task | `rework_requested` | `QUALITY_ISSUES_REQUIRED` |
| REWORK_REQUIRED | IN_PROGRESS | assigned cleaner | `order.execute` | open rework | | `rework_started` | `ORDER_STATE_INVALID` |
| QUALITY_REVIEW | QUALITY_REVIEW | QC | `quality.review` | повторная проверка после rework | new review row | `quality_rechecked` | `ORDER_STATE_INVALID` |
| REQUESTED/QUOTED | CANCELLED | OWNER/MANAGER | `order.cancel` | reason | | `order_cancelled` | `CANCEL_REASON_REQUIRED` |
| CONFIRMED | CANCELLED | OWNER/MANAGER | `order.cancel` | reason | | `order_cancelled` | `CANCEL_REASON_REQUIRED` |
| ASSIGNED/EN_ROUTE/ARRIVED | CANCELLED | OWNER/MANAGER | `order.cancel` | reason | cancel allocations | `order_cancelled` | `CANCEL_REASON_REQUIRED` |
| CONFIRMED/ASSIGNED | CONFIRMED | OWNER/MANAGER | `order.reschedule` | new slot free | move allocations atomically | `order_rescheduled` | `ASSIGNMENT_CONFLICT` |

Все переходы в одной транзакции со status history. Граница: один command = одна DB transaction.

## 3. Assignment lifecycle

`PENDING_ACCEPTANCE | ACCEPTED | DECLINED | REVOKED | COMPLETED`

| Source | Target | Actor | Permission | Meaning | Error |
|---|---|---|---|---|---|
| — | PENDING_ACCEPTANCE | manager assign | `order.assign` | назначение создано | `ASSIGNMENT_CONFLICT` |
| PENDING_ACCEPTANCE | ACCEPTED | assigned employee | `order.execute` | принятие задания | `ASSIGNMENT_NOT_OWNED` |
| PENDING_ACCEPTANCE | DECLINED | assigned employee | `order.execute` | отказ сотрудника | `ASSIGNMENT_NOT_OWNED` |
| PENDING_ACCEPTANCE/ACCEPTED | REVOKED | manager | `order.assign` | снятие назначения | `ORDER_STATE_INVALID` |
| ACCEPTED | COMPLETED | system on order complete | internal | закрытие назначения | |

Замена сотрудника: revoke старого + новое `PENDING_ACCEPTANCE` в одной scheduling transaction. Повторное назначение после decline разрешено другому сотруднику.

Отказ не переводит заказ в CANCELLED автоматически: `assignmentStatus` возвращается к ожиданию менеджера, order остаётся `ASSIGNED` только если оставшаяся бригада полная; иначе manager command `order.unassign` → `CONFIRMED`.

## 4. Payment lifecycle (MVP-C)

Payment: `PENDING → CONFIRMED | REJECTED`, `CONFIRMED → REVERSED`.  
Order payment: `UNPAID | PARTIALLY_PAID | PAID | REFUNDED`.  
Скриншот не подтверждает оплату. PATCH без ledger command запрещён.

## 5. Quality lifecycle (MVP-C)

`NOT_REQUIRED | PENDING_REVIEW | APPROVED | REJECTED | REWORK_REQUIRED`  
Повторная проверка создаёт новую запись review. `REJECTED` без rework не закрывает заказ.

## Запреты

- произвольный PATCH status;
- публичное создание Order в MVP-A;
- показ подтверждения без server transition;
- завершение чужого заказа;
- скрытая повторная конверсия Lead.
