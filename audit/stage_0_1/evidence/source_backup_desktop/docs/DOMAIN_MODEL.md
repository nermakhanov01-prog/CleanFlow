# Доменная модель CleanFlow v1.0

Все бизнес-сущности принадлежат tenant. ID — UUID. Время — UTC.

## 1. Зафиксированная граница MVP-A

Публичный контур MVP-A сохраняет **Quote** и **Lead**.

- Успех формы = Lead записан в PostgreSQL.
- Order в MVP-A не создаётся.
- `POST /api/v1/public/{slug}/orders` относится к MVP-B.
- Статус Lead: `NEW | IN_REVIEW | CONVERTED | REJECTED | SPAM`.
- Конверсия Lead → Order выполняется менеджером в MVP-B, стартовый статус заказа `REQUESTED` или сразу `QUOTED`, если Quote ещё действителен.

Кнопка визарда «Заказать уборку» создаёт Lead с `quoteId`. UI пишет «Заявка принята», не «Заказ подтверждён».

## 2. Tenant и доступ

**Tenant** — компания или частный специалист. Публичный ключ — уникальный `slug`.

**UserAccount** — локальная учётная запись CleanFlow. В `auth_service` поле `authSubject` = JWT `sub`. В `local` — seed-владелец.

**TenantMembership** связывает UserAccount с tenant и ролью:

`PLATFORM_ADMIN | OWNER | MANAGER | TEAM_LEADER | CLEANER | QUALITY_CONTROLLER | ACCOUNTANT`

**TenantSettings** — timezone, booking mode, quote TTL, currency `KZT`, locale, rounding, minOrderTiyn.

## 3. Витрина

**BusinessProfile**, **ProfileVersion**, **BrandingSettings**, **ContactLink**.

Статусы витрины: `ACCEPTING_REQUESTS | LIMITED_AVAILABILITY | FULLY_BOOKED | TEMPORARILY_CLOSED`.

Произвольный CSS/JS запрещён. Кнопка без контактных данных не публикуется.

## 4. Каталог и портфолио

**ServiceCategory**, **Service**, **ServiceAddon**, **PricingVersion**, **PricingRule**, **DurationRule**.

Каталог редактируется владельцем и приходит с backend.

**PortfolioItem**, **PortfolioImage** публикуются только при `publicationConsent = true`.

**MediaObject** хранит ключ файла, tenant, visibility `PUBLIC | PRIVATE`.

## 5. Клиент, расчёт, заявка

**Customer** уникален внутри tenant. Телефон E.164. Одинаковый телефон в другом tenant — другой клиент.

**CustomerAddress** появляется уже в MVP-A, если заявка содержит адрес или район. Коды доступа в обычный комментарий не пишутся.

**CustomerConsent** фиксирует согласие на обработку ПДн.

**Quote**, **QuoteItem** — серверный расчёт в тиынах.

**Lead** — имя, телефон, согласие, источник, optional service/area/date/address/comment, optional quoteId, public number.

Номер заявки возвращается после commit.

## 6. Заказ и исполнение (MVP-B+)

**Order** хранит раздельно `orderStatus`, `paymentStatus`, `qualityStatus`, `assignmentStatus`.

Далее: OrderItem, OrderAssignment, EmployeeAllocation, OrderStatusHistory, Checklist*, PhotoReport, Quality*, CustomerReview.

## 7. Персонал, регулярность, деньги

Сотрудники, графики, отсутствия, бригады — MVP-B.

Recurring, payments, ledger, compensation — MVP-C.

Подтверждённые финансовые проводки только дополняются обратными операциями.

## 8. Служебные сущности MVP-A

**IdempotencyRecord**, **AnalyticsEvent**, **AuditLog**, **RateLimitBucket** (или эквивалент в памяти процесса только для single-instance dev; в Compose — PostgreSQL).

AnalyticsEvent не содержит телефон, адрес и фото.

## 9. Инварианты

1. Репозиторий не читает бизнес-данные без `tenant_id` серверного контекста.
2. Quote принадлежит tenant slug.
3. Lead не считается созданным до commit.
4. Повтор `Idempotency-Key` с тем же телом возвращает тот же Lead.
5. Тот же ключ с другим телом → `409`.
6. Allocation одного сотрудника не пересекаются.
7. `COMPLETED` не означает оплату.
8. Фотоотчёт приватный.
9. Смена шаблона чек-листа не меняет OrderChecklist.
10. Смена прайса не меняет согласованную сумму.
11. Клинер читает только свои заказы.
12. MVP-A не создаёт Order.

## 10. Таблицы MVP-A

```text
tenants
user_accounts
tenant_memberships
tenant_settings
business_profiles
profile_versions
branding_settings
contact_links
service_categories
services
service_addons
pricing_versions
pricing_rules
duration_rules
portfolio_items
portfolio_images
media_objects
customers
customer_addresses
customer_consents
quotes
quote_items
leads
idempotency_records
analytics_events
audit_logs
```

`orders` и остальные таблицы ТЗ §46 создаются миграциями MVP-B/C.
