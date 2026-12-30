# План реализации CleanFlow v1.0

Текущий статус: **Stage 0 закрыт после повторной проверки. Stage 1 не начат.**

Решения: `docs/STAGE_0_DECISIONS.md`.

## 1. Принципы

- Готовая функция пишет и читает PostgreSQL.
- Бизнес-логика вне визуальных компонентов.
- TypeScript strict.
- Деньги в тиынах, расчёт на backend.
- Tenant isolation на сервере.
- Shared Auth Service не изменять.
- Секреты не коммитить.
- Volumes не удалять без разрешения.
- Push не выполнять автоматически.
- Следующий релиз — после проверки предыдущего.

Рабочая директория: `/Users/a/Desktop/Projects/CleanFlow v1.0`.  
Runtime: Docker, Node v22.24.0.  
Порты: `127.0.0.1:3060`, PostgreSQL `127.0.0.1:5438`.  
Host `node_modules` / `.next` запрещены.

## 2. Stage 0

Сделано: gate, архитектура, домен, цена, длительность, календарь, lifecycle, UI/UX, решения.

Не сделано: код приложения, Compose, git commit.

## 3. MVP-A

Цель: `/{locale}/p/{slug}` считает цену на сервере и сохраняет Lead, который видит владелец.

Публичный Order в MVP-A не создаётся.

### Stage 1 — каркас

- Next.js, strict TS, Tailwind, Lucide, next-intl.
- Prisma, PostgreSQL 16.16, схема таблиц MVP-A.
- Compose: `cleanflow-app`, `cleanflow-postgres`, volumes, healthchecks.
- Seed двух tenant.
- GET profile/services/portfolio из БД.
- `MobileProfileLayout`, проверка ширин.
- Команда `docker compose up -d --build` должна стать фактическим закрытием пункта «сборка возможна».

### Stage 2 — шапка, оффер, тема

`ProfileHeader`, `HeroOffer`, theme без FOUC.

### Stage 3 — контакты

WhatsApp/Telegram utilities, скрытие пустых кнопок, событие клика.

### Stage 4 — каталог и портфолио

Данные из БД, before/after, без чужих фото как своих работ.

### Stage 5 — Pricing + Duration

Чистые модули по `PRICING_RULES.md` и `DURATION_RULES.md`. Unit-тесты half-up, минимума, скидок, пола заказа, длительности.

### Stage 6 — калькулятор

Визард, серверный Quote, аннулирование устаревшего расчёта. Дата — пожелание, без резерва сотрудников.

### Stage 7 — Lead

Форма, серверная валидация, rate limit, idempotency, запись Lead. Минимальный `/admin` список заявок. Повтор не создаёт дубль. Order не создаётся.

### Stage 8 — тема, закрытие проверки

Persistence темы, состояние визарда, hydration.

### Stage 9 — Duration в составе MVP-A

Duration уже нужен Quote. Календарное использование — MVP-B. Stage 9 подтверждает формулу и запись `estimatedDurationMinutes`.

### Критерии PASS MVP-A

1. Два tenant изолированы по профилю, каталогу и заявкам.
2. Серверный расчёт совпадает с `PRICING_RULES.md`.
3. Lead после успеха есть в БД и в `/admin`.
4. Повтор idempotency key не создаёт второй Lead.
5. Просроченный Quote отвергается.
6. Order после публичной формы отсутствует.
7. Визитка 320–440 px без горизонтального скролла; desktop ≤ 440 px.
8. Тема и язык не сбрасывают визард.
9. WhatsApp URL валиден.
10. Нет фиктивных отзывов.
11. Unit + integration MVP-A зелёные.
12. Сборка выполнена в Docker, не на host Desktop.

## 4. MVP-B

Order из Lead, confirm/assign, exclusion constraint, кабинет клинера, чек-листы, приватные фото. Default booking: `MANUAL_CONFIRMATION`. Публичный `POST /orders` появляется здесь.

## 5. MVP-C

Recurring, CRM, ledger, compensation, QC, dashboard, аналитика, QR, backup/restore.

Вне MVP: бухгалтерия, банковские автосписания, постоянный GPS, ИИ-оценка качества.

## 6. Тесты

Unit с первого движка. Integration на реальном PostgreSQL в Docker. Playwright smoke после визитки и после Lead. Покрытие не заменяет конкурентные тесты MVP-B.

## 7. Ближайший шаг

Stage 1 в текущем workspace через Docker. Перед первым commit владелец задаёт Git identity. Перенос в `~/Developer/Projects/CleanFlow/` остаётся предпочтительным, когда можно сменить workspace.

## 8. Отчёт после Stage

Что сделано, файлы, решения, тесты, проблемы, остаток, Git SHA если commit существует.
