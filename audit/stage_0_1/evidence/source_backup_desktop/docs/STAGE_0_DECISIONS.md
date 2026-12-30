# Stage 0 — зафиксированные решения

Дата: 2026-12-29. Эти решения закрывают развилки, найденные при повторной проверке Stage 0.

## D1. Директория

Работа продолжается в открытом workspace `/Users/a/Desktop/Projects/CleanFlow v1.0`.

Причина: это текущий Cursor workspace. Перенос без смены workspace спрячет проект.

Следствие: проверка iCloud = FAIL. Обязателен Docker для `node_modules`, `.next`, БД и медиа. Предпочтительный будущий путь: `~/Developer/Projects/CleanFlow/`.

## D2. Runtime

Приложение, install, build и тесты выполняются в Docker на Node **v22.24.0**. Host Node v22.14.0 не является runtime CleanFlow. PostgreSQL **16.16**.

## D3. Порты

App `127.0.0.1:3060`, Postgres `127.0.0.1:5438`.

## D4. MVP-A persist model

Публичная форма создаёт **Lead**. Quote хранит серверный расчёт. **Order в MVP-A не создаётся.**

`POST /public/{slug}/orders` — MVP-B.

UI успеха: «Заявка принята» + номер Lead.

## D5. Деньги

- Хранение и API input/output расчёта: целые тиыны.
- Коэффициенты: базисные пункты, `10000 = 1.00`.
- Деление: half up.
- Default rounding итога: до 1 KZT.
- Минимум услуги — внутри base amount.
- Минимум заказа tenant — пол после скидок.

## D6. Auth

- Shared Auth Service не изменять и project `cleanflow` не создавать без согласования.
- Адаптер `auth_service` обязателен.
- Development default: `AUTH_MODE=local` — только seed-сессия владельца.
- Production: только `auth_service`, иначе fail-fast.

## D7. Назначение сотрудников

Единственный обязательный механизм MVP-B: транзакция + `SELECT FOR UPDATE` в порядке UUID + exclusion constraint `btree_gist` на активные `[start, end)`.

## D8. Длительность

Формула и seed заданы в `DURATION_RULES.md`. Публичный Quote MVP-A использует `plannedCrewSize` услуги.

## D9. Админка MVP-A

Нужен минимальный вход владельца и список заявок. Полная админка ТЗ §41 реализуется по релизам. Пустые разделы не имитируются.

## D10. Git

Репозиторий пока не создан. Commit — только по явной просьбе. Git identity на машине отсутствует; менять git config агент не будет.

## D11. Что не входит в ближайший шаг

MVP-B/C, изменение чужих контейнеров, host-установка зависимостей на Desktop, Production Ready.
