# Архитектура CleanFlow v1.0

## 1. Обзор

Модульный монолит Next.js App Router. Один процесс обслуживает публичные визитки, админку, кабинет клинера, API `/api/v1` и worker.

PostgreSQL — система записи. Медиа — Storage Adapter.

Новая компания подключается tenant-конфигурацией, без форка кода.

```mermaid
flowchart LR
  V[Посетитель] --> P[Публичная визитка]
  O[Владелец / менеджер] --> A[Админ-панель]
  C[Клинер] --> K[Кабинет /cleaner]
  P --> S[Service layer]
  A --> API[Route Handlers]
  K --> API
  API --> S
  S --> R[Repositories]
  S --> PE[Pricing Engine]
  S --> DE[Duration Engine]
  S --> SE[Scheduling Engine]
  S --> AUTH[Auth adapter]
  S --> ST[Storage adapter]
  R --> DB[(PostgreSQL)]
  ST --> FS[(media volume / S3)]
  AUTH -.-> AS[Auth Service]
```

## 2. Слои

| Слой | Расположение | Ответственность |
|---|---|---|
| Маршруты | `src/app` | Страницы и HTTP |
| UI | `src/components` | Отображение |
| Фичи | `src/features` | Клиентские сценарии |
| Движки | `src/features/pricing`, `duration`, `scheduling`, `orders` | Чистые правила без I/O |
| Сервисы | `src/server/services` | Транзакции, права, идемпотентность |
| Репозитории | `src/server/repositories` | SQL с обязательным tenant |
| Инфраструктура | `src/server/database`, `auth`, `storage`, `jobs`, `security` | БД, сессии, файлы, лимиты |

Клиент не импортирует `src/server`. Расчёт цены и длительности выполняется на backend. Tenant ID из тела публичного запроса не принимается: публичный tenant = slug, защищённый tenant = membership сессии.

## 3. Зафиксированные решения Stage 0

Полный список: `docs/STAGE_0_DECISIONS.md`.

- Рабочая директория остаётся текущим workspace; runtime — Docker.
- Деньги — тиыны, коэффициенты — bps, округление half up.
- MVP-A пишет Quote + Lead, Order не создаёт.
- Auth: адаптер к общему сервису; development default `local`; shared Auth не менять.
- Назначение MVP-B: `FOR UPDATE` + exclusion `btree_gist`.

## 4. Границы модулей

Модули ТЗ §6 сохраняют одну зону ответственности. Pricing не назначает людей. Scheduling не считает оплату. Lead Capture не подтверждает заказ. Photo Report не публикует портфолио. Quality Control не принимает решение по одному фото или ИИ.

## 5. Multi-tenant

```text
/{locale}/p/{slug}
```

Каждая бизнес-таблица содержит `tenant_id`. Репозиторий фильтрует по серверному контексту. Совпадение телефона в двух компаниях не объединяет клиентов. Приватные фото — только авторизованный доступ и короткоживущая ссылка.

Защищённый запрос: аутентификация → membership → RBAC → ресурс того же tenant → для клинера назначение на заказ.

## 6. Аутентификация

Интерфейс `AuthProvider`:

- `local`: HttpOnly cookie, seed-владелец, пароль через стойкий hash, без публичной регистрации;
- `auth_service`: проверка RS256 JWT через JWKS, claims `iss`, `aud`, `exp`, `sub`; при необходимости проверка сессии.

Роли компании читаются из `tenant_memberships`.

Development default — `local`, потому что audience `cleanflow` в общем Auth Service не создавался. Production требует `auth_service`.

Публичные POST защищены rate limit и `Idempotency-Key`.

## 7. Данные и деньги

UUID, UTC, `[start, end)`, тиыны, снимки прайса и чек-листов, запрет cascade delete для заказов/оплат/аудита.

Контракт сумм: поля `*Tiyn` целым числом. Правила: `PRICING_RULES.md`, `DURATION_RULES.md`, `SCHEDULING_RULES.md`.

## 8. API по релизам

MVP-A public:

```text
GET  /api/v1/public/{slug}/profile
GET  /api/v1/public/{slug}/services
GET  /api/v1/public/{slug}/portfolio
POST /api/v1/public/{slug}/quotes
POST /api/v1/public/{slug}/availability
POST /api/v1/public/{slug}/leads
POST /api/v1/public/{slug}/events
```

MVP-A admin, минимальный контур заявок:

```text
POST /api/v1/admin/session
GET  /api/v1/admin/leads
GET  /api/v1/admin/leads/{id}
```

`POST /api/v1/public/{slug}/orders` и остальные endpoint'ы ТЗ §47 включаются в MVP-B/C.

Health: `GET /api/health/live`, `GET /api/health/ready`.

Идемпотентность: тот же ключ + то же тело = исходный ответ; тот же ключ + другое тело = `409`.

## 9. Файлы, worker, i18n, UI

Публичные медиа профиля и приватные фото разделены. EXIF чистятся. Портфолио не публикуется из фотоотчёта автоматически.

MVP-A истечение Quote проверяет синхронно при lead submit. Worker можно не запускать до фоновых заданий.

Локали `ru` и `kk`. Публичная визитка — max-width 440 px. Админка — полная ширина desktop.

## 10. Структура

База — ТЗ §7. Допустимы `[locale]/layout.tsx`, `src/proxy.ts`, `src/server/security`, `src/i18n`, `prisma/sql`, `scripts`, compose-профили, `docs/API_CONTRACT.md`, `docs/DURATION_RULES.md`, `docs/STAGE_0_DECISIONS.md`.

## 11. Безопасность

Секреты вне образа. Production fail-fast. CSRF для cookie-сессий. IDOR-проверки. Логи без полных телефонов и адресов. Admin/cleaner/customer/orders/private photos — `noindex`.

Перед production нужна отдельная проверка требований законодательства РК о персональных данных.

## 12. Релизы

| Релиз | Содержание | Выход |
|---|---|---|
| MVP-A | визитка, каталог, калькулятор, Lead, тема, i18n, два tenant, минимальный список заявок | Lead есть в БД и в `/admin`, цена серверная |
| MVP-B | Order, календарь, сотрудники, клинер, чек-листы, фото | нет двойного назначения |
| MVP-C | регулярность, ledger, QC, аналитика | проводки только дополняются |

Следующий релиз стартует после проверки предыдущего.
