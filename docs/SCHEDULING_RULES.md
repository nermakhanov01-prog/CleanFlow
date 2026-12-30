# Scheduling Architecture — Stage 0.1I

Реализация: MVP-B. Stage 0.1 фиксирует спецификацию.  
Работающая конкурентная защита приложения: **NOT TESTED**.  
Эксперимент exclusion constraint во временной БД: выполнен, см. evidence. Это не доказательство приложения.

Production-таблицы CleanFlow не создавались. Миграции в чужие БД не выполнялись.

## Механизм

Обязательны вместе:

- PostgreSQL transactions
- `SELECT FOR UPDATE`
- `btree_gist`
- exclusion constraints
- `tstzrange`
- интервалы `[start, end)`

Альтернатива «SERIALIZABLE или FOR UPDATE» снята. Базовый уровень: `READ COMMITTED` + row locks + exclusion.

## Таблицы MVP-B

```text
employees
employee_schedules
employee_absences
employee_skills
teams
team_members
employee_allocations
equipment
equipment_allocations
service_zones
employee_service_zones
```

## employee_allocations

| Поле | Смысл |
|---|---|
| tenant_id | tenant |
| employee_id | сотрудник |
| order_id | заказ |
| allocation_type | `ORDER` / `ABSENCE` / `HOLD` |
| start_at / end_at | UTC, end exclusive |
| status | `ACTIVE` / `CANCELLED` |
| cancelled_at | время снятия |

Отпуска и отсутствия пишутся в тот же реестр `employee_allocations` с `allocation_type='ABSENCE'`. Один exclusion не даёт пересечь заказ и отпуск.

## SQL DDL (проект, не миграция)

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE employee_allocations (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  employee_id uuid NOT NULL,
  order_id uuid,
  allocation_type text NOT NULL,
  start_at timestamptz NOT NULL,
  end_at timestamptz NOT NULL,
  status text NOT NULL,
  cancelled_at timestamptz,
  CONSTRAINT employee_allocations_time_chk CHECK (end_at > start_at),
  CONSTRAINT employee_allocations_type_chk CHECK (allocation_type IN ('ORDER','ABSENCE','HOLD')),
  CONSTRAINT employee_allocations_status_chk CHECK (status IN ('ACTIVE','CANCELLED'))
);

ALTER TABLE employee_allocations
  ADD CONSTRAINT employee_allocations_no_overlap
  EXCLUDE USING gist (
    employee_id WITH =,
    tstzrange(start_at, end_at, '[)') WITH &&
  )
  WHERE (status = 'ACTIVE');
```

Тот же exclusion применяется к `equipment_allocations` по `equipment_id`.

## Бригада

1. Отсортировать UUID сотрудников.
2. `SELECT … FROM employees WHERE id = ANY($ids) ORDER BY id FOR UPDATE`.
3. Проверить active, skills, zone, schedule, allocations, equipment.
4. Вставить все allocations.
5. При любом конфликте — `ROLLBACK` всей транзакции.

Частичная бригада запрещена.

## Lock ordering / deadlock / retry

- Всегда блокировать сотрудников по возрастанию UUID, затем equipment UUID.
- Deadlock (`40P01`) и serialization/exclusion: retry до 3 раз с jitter 20–50 ms.
- После retries: `ASSIGNMENT_CONFLICT`.
- Exclusion violation: `EMPLOYEE_OVERLAP` или `EQUIPMENT_OVERLAP`.
- Absence: `EMPLOYEE_ABSENT`.
- Inactive: `EMPLOYEE_INACTIVE`.

## Операции

- Cancellation: allocations → `CANCELLED`, `cancelled_at=now()`, constraint их больше не держит.
- Reassignment: одна транзакция, сначала lock новых и старых UUID в общем порядке, затем cancel old + insert new.
- Rescheduling: та же схема на новом интервале; при конфликте старый слот сохраняется.
- Travel buffer входит в `end_at` allocation один раз.

## Эксперимент Stage 0.1

Временный контейнер `cleanflow-stage01-pg-probe` на `postgres:16.16-alpine`:

- смежные `[10:00,12:00)` и `[12:00,14:00)` вставились;
- пересечение `[11:00,13:00)` отвергнуто exclusion;
- после cancel первого интервала пересекающая вставка прошла;
- контейнер удалён.

Приложение CleanFlow этим не проверялось.

## Коды ошибок

`ASSIGNMENT_CONFLICT`, `EMPLOYEE_OVERLAP`, `EQUIPMENT_OVERLAP`, `EMPLOYEE_ABSENT`, `EMPLOYEE_INACTIVE`, `SKILL_MISMATCH`, `ZONE_MISMATCH`, `DEADLOCK_RETRY_EXHAUSTED`.
