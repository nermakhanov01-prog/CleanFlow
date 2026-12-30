# Database Scope — Stage 0.1K

Production-таблицы на Stage 0.1 не создаются. Ниже — контракт схемы.

Общие правила MVP-A:

- PK: `uuid`
- tenant scope: колонка `tenant_id`, кроме `tenants`
- время: `timestamptz` UTC
- деньги: `BIGINT` minor units
- удаление: restrict для истории; soft-hide где нужно витрине
- доступ: repository всегда фильтрует tenant серверного контекста

## Когда создаётся customer

При успешной записи Lead:

1. Ищется `customers` по `(tenant_id, phone_e164)`.
2. Если нет — создаётся новая карточка.
3. Если есть — Lead ссылается на существующую карточку того же tenant.

Телефон не доказывает личность. Клиенты разных tenant не объединяются. Совпадение телефона — только внутри одного tenant как «возможный тот же контакт», без автоматического merge ФИО.

## MVP-A tables

### tenants
Назначение: компания. PK `id`. Unique `slug`. Check slug charset. Delete: restrict. Access: platform / membership.

### tenant_settings
1:1 tenant. Rounding, min order, timezone, quote TTL, auth mode flags. FK tenant. Delete: restrict.

### external_identities
Связь внешней identity. Unique `(issuer, subject)`. Email не unique identity. Не tenant-scoped. Access: auth adapter.

### tenant_memberships
User/identity ↔ tenant ↔ role. Unique `(tenant_id, identity_id)`. FK identity, tenant. Index `(tenant_id, role)`. Delete: restrict. Access: admin same tenant.

### business_profiles
Публичный профиль. Unique `tenant_id`. FK tenant. Access: public read published, owner write.

### profile_versions
История черновик/публикация. FK profile. Index `(tenant_id, created_at)`.

### branding_settings
Allowlist токенов. Unique tenant. Check colors in allowlist at app+DB where feasible.

### contact_links
FK tenant. Index `(tenant_id, sort_order)`. Check type enum. Empty target не публикуется.

### service_categories
FK tenant. Unique `(tenant_id, slug)`. Soft-hide.

### services
FK tenant, category. Check unit enum, `unit_price_minor >= 0`. Index `(tenant_id, category_id)`.

### service_addons
FK tenant. Compatibility table or uuid[] + check at service. Prices `>= 0`.

### pricing_versions
FK tenant. Unique one `PUBLISHED` active per tenant (partial unique). Snapshot immutable after publish.

### pricing_rules
FK pricing_version. Check bps ranges, money `>= 0`.

### duration_rules
FK tenant + version. Minutes `>= 0`, crew `>= 1`.

### portfolio_items
FK tenant. Publish only with consent flag.

### portfolio_images
FK item. Storage key. Public media only.

### customers
FK tenant. Unique `(tenant_id, phone_e164)`. Phone not identity proof.

### customer_addresses
FK customer+tenant. Access: admin; cleaner later sees assigned order address only.

### customer_consents
FK customer/lead. Stores consent type + timestamp + text version.

### leads
FK tenant, optional customer, optional quote. Unique `(tenant_id, public_number)`. Check status enum. Index `(tenant_id, status, created_at)`, phone search.

### lead_status_history
Append-only. FK lead. No update/delete by app role.

### lead_notes
Manager comments. FK lead+tenant.

### quotes
FK tenant. Money columns BIGINT. Unique public usage: one lead per quote (`leads.quote_id` unique where not null). Status `ACTIVE|SUPERSEDED|EXPIRED`.

### quote_items
FK quote. Line amounts BIGINT.

### analytics_events
FK tenant. No phone/address/photo. Index `(tenant_id, name, created_at)`.

### audit_logs
Append-only. Actor, action, entity. Mask PII.

### idempotency_keys
Unique `(tenant_id, scope, key)`. Stores request hash + response. TTL documented, rows retained through TTL then eligible for purge job.

## MVP-B
orders, order_items, employees, skills, schedules, absences, teams, team_members, allocations, equipment, equipment_allocations, service_zones, employee_service_zones, checklists, photo_reports, order_status_history.

## MVP-C
quality_*, recurring_*, payments, financial_ledger, compensation_*, advanced analytics aggregates.

## Политика хранения MVP-A
Leads/quotes/audit: не каскадно удалять. Media: private keys. Retention production уточняется перед запуском по требованиям РК о ПДн.
