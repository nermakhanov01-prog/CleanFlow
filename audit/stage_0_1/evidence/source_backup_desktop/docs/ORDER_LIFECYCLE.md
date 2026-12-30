# Жизненный цикл заказа

Статусы заказа, оплаты, назначения и контроля качества хранятся раздельно.

MVP-A заказы не создаёт. Документ задаёт целевую машину MVP-B, чтобы Lead потом конвертировался без смены смысла статусов.

## 1. Статус заказа

```text
REQUESTED
QUOTED
CONFIRMED
ASSIGNED
EN_ROUTE
ARRIVED
IN_PROGRESS
QUALITY_REVIEW
REWORK_REQUIRED
COMPLETED
CANCELLED
```

`COMPLETED` и `CANCELLED` терминальны для основного потока визита.

## 2. Допустимые переходы

| Из | В | Кто | Обязательные данные | Побочные операции |
|---|---|---|---|---|
| Lead `NEW`/`IN_REVIEW` | Order `REQUESTED` | MANAGER, OWNER | Lead того же tenant | Lead → `CONVERTED` |
| `REQUESTED` | `QUOTED` | MANAGER, OWNER | действительный Quote или новый осмотровый расчёт | снимок суммы |
| `REQUESTED` / `QUOTED` | `CONFIRMED` | MANAGER, OWNER; backend в `INSTANT_BOOKING` | согласованная сумма, дата/слот | audit, `order_confirmed` |
| `CONFIRMED` | `ASSIGNED` | MANAGER, OWNER, TEAM_LEADER | полная бригада | атомарные allocations |
| `ASSIGNED` | `CONFIRMED` | MANAGER, OWNER | причина снятия | release allocations, `assignmentStatus=RELEASED` |
| `ASSIGNED` | `EN_ROUTE` | назначенный CLEANER / TEAM_LEADER | принятие задания уже выполнено или совмещено | событие клинера |
| `ASSIGNED` | `ARRIVED` | назначенный сотрудник | компания разрешила пропуск `EN_ROUTE` | |
| `EN_ROUTE` | `ARRIVED` | назначенный сотрудник | — | |
| `ARRIVED` | `IN_PROGRESS` | назначенный сотрудник | — | `cleaning_started` |
| `IN_PROGRESS` | `QUALITY_REVIEW` | назначенный сотрудник | обязательные пункты закрыты или эскалированы | фото по шаблону |
| `IN_PROGRESS` | `COMPLETED` | MANAGER, OWNER | QC для услуги `NOT_REQUIRED`, обязательные пункты закрыты | `cleaning_completed` |
| `QUALITY_REVIEW` | `COMPLETED` | QUALITY_CONTROLLER, MANAGER, OWNER | `qualityStatus=APPROVED` | `quality_approved` |
| `QUALITY_REVIEW` | `REWORK_REQUIRED` | QUALITY_CONTROLLER, MANAGER, OWNER | issues | `rework_requested` |
| `REWORK_REQUIRED` | `IN_PROGRESS` | назначенный сотрудник | открытый rework | |
| `REQUESTED` / `QUOTED` / `CONFIRMED` / `ASSIGNED` / `EN_ROUTE` / `ARRIVED` | `CANCELLED` | MANAGER, OWNER | причина | release allocations |

Принятие задания клинером — отдельный флаг `acceptedAt` на assignment. Само по себе оно не меняет `orderStatus`. Переход `ASSIGNED → EN_ROUTE` доступен после принятия.

Запрещено:

- `IN_PROGRESS → COMPLETED` при нерешённых обязательных пунктах без документированного решения OWNER/MANAGER/QUALITY_CONTROLLER;
- завершение чужого заказа;
- показ `CONFIRMED` до commit;
- считать `COMPLETED` оплатой;
- создавать Order публичной формой MVP-A.

## 3. Статус назначения

```text
UNASSIGNED
ASSIGNED
RELEASED
```

Частичное назначение в БД не хранится: транзакция откатывается, статус остаётся `UNASSIGNED`.

## 4. Статус оплаты

Заказ: `UNPAID | PARTIALLY_PAID | PAID | REFUNDED`  
Платёж: `PENDING | CONFIRMED | REJECTED | REVERSED`

Скриншот перевода не подтверждает платёж.

## 5. Статус контроля качества

```text
NOT_REQUIRED
PENDING_REVIEW
APPROVED
REJECTED
REWORK_REQUIRED
```

`REJECTED` без rework оставляет заказ в `QUALITY_REVIEW` до решения уполномоченного сотрудника. Фото не заменяет проверку. ИИ решение не принимает.

## 6. Отмена

Seed-причины: отказ клиента; нет бригады; клиент не подтвердил новую стоимость; дубль; объект недоступен; иное с комментарием.

Отмена снимает будущие allocations. Финансовые проводки сохраняются.

## 7. Повторная уборка

Rework остаётся на том же Order. Новый платный визит клиента — новый Order с `repeatOfOrderId`.
