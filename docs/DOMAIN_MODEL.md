# Domain Model

См. `DATABASE_SCOPE.md`, `MVP_A_SCOPE.md`, `ORDER_LIFECYCLE.md`.

Ключевые сущности MVP-A: Tenant, ExternalIdentity, Membership, Profile, Catalog, Quote, Lead, Customer.

Customer создаётся/находится при Lead внутри tenant по телефону. Телефон не доказательство личности.

Quote опционален. Lead без Quote допустим для консультации.

Order появляется только в MVP-B из QUALIFIED Lead.

Деньги: `Money { currency: "KZT", amountMinor: string }`.
