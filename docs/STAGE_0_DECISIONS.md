# Stage 0 / 0.1 decisions

Каноническая директория: `/Users/a/Developer/Projects/CleanFlow`.

Решения Stage 0, отменённые в 0.1:

- работа на iCloud Desktop;
- `AUTH_MODE=local` с хранением паролей;
- деньги как внутренний `*Tiyn` без объекта `Money`;
- последовательное суммирование процентных скидок по умолчанию.

Актуальные решения:

1. Workspace вне iCloud: `/Users/a/Developer/Projects/CleanFlow`.
2. Runtime pin: Node image digest + Postgres image digest из `RUNTIME_LOCK.md`.
3. Auth modes: `mock` / `dev_stub` / `auth_service`.
4. MVP-A: Lead + optional Quote, без Order.
5. Pricing: `Money.amountMinor` string, half up, одна максимальная скидка по умолчанию.
6. Duration: формулы Stage 0.1H, Stage 9 не переносится.
7. Scheduling: FOR UPDATE + btree_gist exclusion, absence в том же allocation registry.
8. Git commit: BLOCKED до локальной identity пользователя.
9. Stage 1 не стартует без отдельного разрешения.
