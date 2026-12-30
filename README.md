# CleanFlow — учебный MVP

Демонстрационная веб-визитка клининговой компании CLEAN SPACE (Астана) с калькулятором, заявками и простой админ-панелью.

Статус: **EDUCATIONAL MVP READY** после успешного запуска. Это не Production Ready.

## Запуск

```bash
cd /Users/a/Developer/Projects/CleanFlow
cp .env.example .env
docker compose up -d --build
```

- Визитка: http://127.0.0.1:3060
- Админка: http://127.0.0.1:3060/admin
- Health: http://127.0.0.1:3060/api/health

Пароль администратора по умолчанию: `cleanflow-admin`

Остановка:

```bash
docker compose down
```

Volume `cleanflow_pgdata` сохраняет заявки между перезапусками. Не удаляйте его без необходимости.

## Что умеет MVP

- Мобильная визитка 440 px
- Светлая и тёмная темы
- Каталог услуг из PostgreSQL
- Пошаговый калькулятор
- Сохранение заявки
- Админ-список, поиск и смена статуса

Контакты WhatsApp/Telegram демонстрационные.
