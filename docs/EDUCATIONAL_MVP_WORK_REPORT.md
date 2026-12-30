# CleanFlow — отчёт о выполненной работе

**Дата отчёта:** 2026-12-29 21:37 (UTC+5, `Asia/Almaty`)  
**Проект:** CleanFlow v1.0, учебный Mini-SaaS  
**Рабочий каталог приложения:** `/Users/a/Developer/Projects/CleanFlow`  
**Открытый workspace Cursor:** `/Users/a/Desktop/Projects/CleanFlow v1.0` (только документация Stage 0)  
**Итоговый статус:** `EDUCATIONAL MVP READY`  
**Production Ready:** не заявлен

Этот отчёт фиксирует реализацию учебного MVP и независимую повторную проверку. Расширенное ТЗ CleanFlow v1.0 и этапы MVP-B/MVP-C в объём работы не входили.

---

## 1. Цель этапа

После Stage 0 / Stage 0.1 приоритет изменён: быстро собрать, запустить и показать работающий учебный MVP.

Обязательный результат:

- публичная визитка CLEAN SPACE в Астане;
- каталог услуг из PostgreSQL;
- пошаговый калькулятор с серверным расчётом;
- форма заявки и сохранение Lead;
- простая `/admin` с паролем из environment;
- Docker Compose на портах `3060` и `5438`.

Вне объёма учебного MVP:

- multi-tenant;
- общий Auth Service;
- календарь сотрудников и доступность бригад;
- финансовый регистр, зарплаты, регулярные заказы;
- фотоотчёты, контроль качества, ИИ;
- платежи, нагрузочное тестирование, production security audit.

---

## 2. Что сделано

### 2.1. Инфраструктура

- Next.js App Router, TypeScript strict, Tailwind CSS, Lucide, React Hook Form, Zod, next-themes.
- Prisma ORM и PostgreSQL 16.16.
- Docker Compose: `cleanflow-app`, `cleanflow-postgres`.
- Миграция `prisma/migrations/20261229160831_init`.
- Seed: 6 услуг и 4 дополнительные опции.
- Healthcheck приложения и БД.
- Volumes: Compose-имя `cleanflow_pgdata`, фактическое Docker-имя `cleanflow_cleanflow_pgdata`.
- Порты опубликованы только на localhost.

### 2.2. Публичная визитка

- Мобильная колонка до 440 px, центрирование на desktop.
- Шапка: логотип CS, CLEAN SPACE, Астана, статус «Принимаем заявки».
- Заголовок «Чистый дом. Больше времени для себя».
- Кнопки: расчёт стоимости, WhatsApp, Telegram, каталог, заявка.
- Демонстрационный режим явно подписан.
- Светлая и тёмная темы с сохранением после перезагрузки.
- Каталог с фото, описанием и ценой «от …».
- Выбор услуги открывает калькулятор.

### 2.3. Калькулятор и заявка

Пять шагов: услуга → количество → допы → итог и желаемая дата → форма.

Формула MVP:

- основная стоимость = тариф × количество;
- для помещений действует минимум 15 000 ₸;
- итог = основная стоимость после минимума + допы;
- деньги хранятся в целых тиынах, `1 ₸ = 100 тиын`.

Форма: имя, телефон `+7` с маской, комментарий, согласие на обработку данных.  
Сервер повторно валидирует телефон и пересчитывает цену.  
Успех: «Заявка успешно принята» и номер Lead. Заявка не считается бронированием.

### 2.4. Админ-панель

- `/admin`, локальный вход по `ADMIN_PASSWORD`.
- HttpOnly cookie `cleanflow_admin`.
- Показатели: всего, новые, обработанные, предварительная сумма.
- Таблица заявок, поиск, смена статуса: Новая / В обработке / Завершена / Отменена.
- Данные читаются из PostgreSQL.

### 2.5. API

| Метод | Путь | Назначение |
|---|---|---|
| GET | `/api/health` | Проверка приложения и БД |
| GET | `/api/services` | Каталог и допы |
| POST | `/api/calculate` | Серверный расчёт |
| POST | `/api/leads` | Создание заявки |
| POST | `/api/admin/login` | Вход администратора |
| GET | `/api/admin/leads` | Список и статистика, защита cookie |
| PATCH | `/api/admin/leads/{id}` | Смена статуса, защита cookie |

---

## 3. Адреса и запуск

- Визитка: [http://127.0.0.1:3060](http://127.0.0.1:3060)
- Админка: [http://127.0.0.1:3060/admin](http://127.0.0.1:3060/admin)
- Health: [http://127.0.0.1:3060/api/health](http://127.0.0.1:3060/api/health)
- Пароль администратора по умолчанию: `cleanflow-admin`

```bash
cd /Users/a/Developer/Projects/CleanFlow
cp .env.example .env
docker compose up -d --build
```

Остановка: `docker compose down`.  
Заявки сохраняются в volume PostgreSQL. Volume без необходимости не удалять.

На момент отчёта:

| Проверка | Факт |
|---|---|
| `cleanflow-app` | healthy |
| `cleanflow-postgres` | healthy |
| `GET /api/health` | `{"status":"ok"}` |
| Node в контейнере | v22.24.0 |
| PostgreSQL | 16.16 |
| Услуги / допы | 6 / 4 |
| Заявки в БД | 8, включая тестовые записи проверки |

---

## 4. Стек и основные файлы

| Компонент | Версия / факт |
|---|---|
| Next.js | 15.5.9 |
| React | 19.1.2 |
| Prisma | 6.19.1 |
| Zod | 3.25.76 |
| TypeScript | 5.9.3 |
| Tailwind CSS | 4.3.5 |
| PostgreSQL image | `postgres:16.16-alpine` |
| Node image | `node:22-alpine` |

Ключевые каталоги:

- `src/app` — страницы и API;
- `src/components` — визитка, калькулятор, админка;
- `src/lib` — цена, телефон, схема заявки, cookie-админка;
- `prisma/schema.prisma`, `prisma/seed.ts`;
- `Dockerfile`, `docker-compose.yml`, `.env.example`, `README.md`.

Таблицы БД: `Service`, `ServiceAddon`, `Lead`, `LeadItem`, `_prisma_migrations`.  
Таблица `Order` в учебном MVP не создавалась.

---

## 5. Независимая проверка

Повторная проверка выполнена 2026-12-29 21:33–21:36 (UTC+5): код, Docker, API, PostgreSQL, браузер, `docker compose restart`.

### 5.1. Критерии приёмки FAST MVP

| # | Сценарий | Результат | Доказательство |
|---|---|---|---|
| 1 | Приложение запускается | PASS | оба контейнера healthy |
| 2 | Визитка открывается | PASS | `/` HTTP 200, CLEAN SPACE, Астана |
| 3 | 390 px без горизонтального скролла | PASS | `innerWidth=390`, `scrollWidth=390`, `overflowX=false` |
| 4 | Светлая и тёмная темы | PASS | class `light` → `dark` |
| 5 | Тема сохраняется после reload | PASS | `localStorage.theme=dark`, после reload class `dark` |
| 6 | Каталог отображается | PASS | 6 услуг из PostgreSQL |
| 7 | Калькулятор считает стоимость | PASS | UI: 40 м² + минимум + духовка = 19 000 ₸ |
| 8 | Неверный телефон отклоняется | PASS | UI: «Введите телефон в формате +7.»; запись в БД не создана |
| 9 | Заявка сохраняется в PostgreSQL | PASS | `CS-11341574`, `+77015550196`, `1900000` тиын |
| 10 | Заявка видна в админке | PASS | поиск «Браузер Аудит» оставил 1 строку |
| 11 | Статус меняется | PASS | `NEW` → `IN_PROGRESS` в UI и БД |
| 12 | Данные переживают restart | PASS | 6 заявок до restart, те же 6 после |
| 13 | Критические ошибки браузера | PASS | 7/7 фото загружены, страница после restart открылась |

Дополнительно подтверждено:

- desktop: карточка 440 px, центрирование, overflow нет;
- 320 px: `scrollWidth=320`, overflow нет;
- WhatsApp URL: `https://wa.me/77000000000?text=...`;
- Telegram URL: `https://t.me/clean_space_demo`;
- `tsc --noEmit --incremental false` в Docker: exit 0;
- сервер игнорирует клиентский `totalTiyn`;
- `/api/admin/leads` без cookie: 401;
- поддельная cookie: 401;
- неверный пароль: 401;
- cookie: `HttpOnly; SameSite=lax; Max-Age=43200`;
- HTML `/admin` без сессии не содержит телефоны заявок;
- чужие контейнеры `prokatdesk-app`, `mebelcalc-app` и Auth `:8001` не останавливались.

### 5.2. Расчётная матрица API

| Сценарий | Ожидание | Факт |
|---|---|---|
| Поддерживающая, 40 м² | 15 000 ₸ | 1 500 000 тиын |
| Поддерживающая, 40 м² + духовка | 19 000 ₸ | 1 900 000 тиын |
| Поддерживающая, 50 м² | 17 500 ₸ | 1 750 000 тиын |
| Генеральная, 20 м² | 15 000 ₸ | минимум |
| Генеральная, 30 м² | 19 500 ₸ | 1 950 000 тиын |
| После ремонта, 10 м² | 15 000 ₸ | минимум |
| Офис, 40 м² | 15 000 ₸ | минимум |
| Офис, 60 м² | 18 000 ₸ | 1 800 000 тиын |
| Диван × 2 | 24 000 ₸ | 2 400 000 тиын |
| Окна × 3 | 6 000 ₸ | 600 000 тиын |
| 43 м² + 4 допа | 32 550 ₸ | 3 255 000 тиын |

Некорректные запросы отклонены: количество `0`, дробное количество, неизвестная услуга, неизвестный доп, количество `10001`.

### 5.3. Скриншоты проверки

- `/Users/a/Developer/Projects/CleanFlow/screenshots/cleanflow-mobile-390-light.png`
- `/Users/a/Developer/Projects/CleanFlow/screenshots/cleanflow-mobile-390-dark.png`
- `/Users/a/Developer/Projects/CleanFlow/screenshots/cleanflow-calculator.png`
- `/Users/a/Developer/Projects/CleanFlow/screenshots/cleanflow-light-theme.png`
- `/Users/a/Developer/Projects/CleanFlow/screenshots/cleanflow-admin-wide.png`
- `/Users/a/Developer/Projects/CleanFlow/screenshots/cleanflow-lead-success.png`
- `/Users/a/Developer/Projects/CleanFlow/screenshots/cleanflow-catalog-dark.png`

---

## 6. Дефекты надёжности

Основной демонстрационный сценарий работает. Для надёжности остаются незакрытые пункты.

1. **Дубль допа в API завышает цену.**  
   `POST /api/calculate` с двумя `addon-oven` вернул 23 000 ₸ вместо 19 000 ₸. UI так не отправляет, прямой вызов API — да.

2. **Повторный `POST /api/leads` создаёт вторую заявку.**  
   Два одинаковых запроса дали `CS-18733252` и `CS-18734118`. Кнопка UI блокируется на время отправки, серверной идемпотентности нет.

3. **Битый JSON даёт HTTP 500.**  
   `POST /api/leads` и `POST /api/admin/login` с невалидным телом отвечают ошибкой сервера вместо 400.

4. **Админ-токен не проверяет срок.**  
   HMAC проверяется, timestamp в токене не проверяется.

5. **`npm audit --omit=dev`: 8 уязвимостей, 1 critical, 7 high.**  
   Затронуты Next.js 15.5.9, Zod 3.25.76, Prisma 6.19.1.

6. **Автотестов нет.** Приёмка держалась на сценарной проверке.

7. **Git commit отсутствует.** Репозиторий создан, коммитов нет.

8. **Мелкие расхождения со спецификацией MVP.**  
   В форме нет отдельного поля «Вид услуги».  
   В админке нет отдельного раздела «Главная».  
   README указывает volume `cleanflow_pgdata`, Docker показывает `cleanflow_cleanflow_pgdata`.  
   В логах есть предупреждение `"next start" does not work with "output: standalone"`.  
   На хосте в Developer-каталоге лежит `node_modules/`.

---

## 7. Известные ограничения

- Это учебный MVP, не production-система.
- Контакты демонстрационные: `77000000000`, `clean_space_demo`.
- Пароль админки локальный и задан в `.env.example`.
- Заявка не подтверждает бронирование.
- Нет скидок, календаря бригад, оплаты, Auth Service и AI.
- Открытый workspace Cursor содержит документацию Stage 0; исполняемый код лежит в `/Users/a/Developer/Projects/CleanFlow`.
- Во время проверки в БД добавлены тестовые заявки (`Аудит *`, `Браузер Аудит`, `Дубль Клик`).

---

## 8. Что не делалось

- Git commit и push.
- Интеграция с общим Auth Service.
- Изменение чужих проектов, контейнеров и volumes.
- MVP-B и MVP-C.
- Исправление дефектов из раздела 6: текущий запрос ограничивался отчётом.

---

## 9. Вывод

Учебный MVP CLEAN SPACE собран, запущен и повторно проверен по 13 критериям FAST MVP. Публичная визитка, каталог, калькулятор, заявка, админка и сохранность данных после restart подтверждены.

Статус этапа: **`EDUCATIONAL MVP READY`**.  
Надёжность API, повторной отправки заявки и зависимостей для учебного контура закрыта не полностью.
