# Stage 0 — Environment Gate (CleanFlow v1.0)

**Первая проверка:** 2026-12-29 19:15 (UTC+5 / `Asia/Almaty`)  
**Повторная проверка:** 2026-12-29 19:46 (UTC+5 / `Asia/Almaty`)  
**Запрошенная директория:** `/Users/a/Desktop/Projects/CleanFlow v1.0`  
**Рекомендуемая директория по ТЗ §4:** `~/Developer/Projects/CleanFlow/`  
**Фактическая рабочая директория:** `/Users/a/Desktop/Projects/CleanFlow v1.0`  
**Вердикт после закрытия Stage 0:** **CONDITIONAL PASS для Docker-разработки в текущей директории.** Проверка «директория вне iCloud Drive» = **FAIL**.

Существующие проекты, контейнеры, volumes и пользовательские файлы не изменялись и не удалялись. Auth Service не переконфигурировался. Проект Auth `cleanflow` не создавался.

---

## 1. Сводка проверок

| # | Проверка | Наблюдение 19:46 | Критичность | Статус |
|---|---|---|---|---|
| 1 | Рабочая директория | Открытый workspace Cursor, есть только `docs/` | INFO | PASS |
| 2 | Дисковое пространство | 688 GiB свободно из 926 GiB (`/System/Volumes/Data`, 24% занято) | INFO | PASS |
| 3 | Docker и Docker Compose | Docker 29.10.2, Compose v5.8.1, демон запущен | INFO | PASS |
| 4 | Node.js и Git | Host Node `v22.14.0`, npm `10.9.2`, Git `2.39.5`. Runtime CleanFlow: Docker `node:22-alpine` = **v22.24.0** | INFO | PASS |
| 5 | Конфликты портов | Заняты `3001`, `3005`, `3010`, `3020`, `3030`, `3040`, `3050`, `5434`–`5437`, `8001`, `18001`. Свободны `3000`, `3060`, `5432`, `5438` | MEDIUM | RESOLVED BY DESIGN |
| 6 | Существующие сервисы | 49 running containers. Auth `:8001` `/health` и `/ready` = 200 | INFO | PASS |
| 7 | iCloud Drive | Desktop синхронизируется: `FXICloudDriveDesktop=1`, xattr `com.apple.icloud.desktop` | CRITICAL | FAIL / MITIGATED FOR BUILD ARTIFACTS |
| 8 | Локальная сборка CleanFlow | Приложения ещё нет. Проверены runtime: Docker Node v22.24.0 и PostgreSQL 16.16 стартуют. Соседние Next-стеки `prokatdesk` и `mebelcalc` healthy | INFO | PARTIAL |
| 9 | Git-репозиторий | Каталог не является git-репозиторием. `~/.gitconfig` отсутствует | INFO | OPEN |

Пункт 8 закрывается фактически на Stage 1 командой `docker compose up -d --build`. До этой команды gate не утверждает, что CleanFlow собирается.

---

## 2. Хост

- macOS Darwin 25.6.0, `arm64` (Apple M5 Pro)
- 15 логических ядер, 24 GiB RAM
- Docker VM: 15 CPU, 7.75 GiB RAM
- `psql` на хосте отсутствует
- `pnpm` / `yarn` / `bun` отсутствуют; пакетный менеджер — `npm`
- Глобальный Git identity не задан. Конфигурация Git не изменялась. Первый commit потребует identity; задавать его будет владелец репозитория.

---

## 3. iCloud Drive (CRITICAL, FAIL)

```text
$ defaults read com.apple.finder FXICloudDriveDesktop
1

$ xattr ~/Desktop
com.apple.file-provider-domain-id
com.apple.fileprovider.detached#B
com.apple.icloud.desktop
```

`~/Developer/Projects` находится вне iCloud (`com.apple.provenance` only).

**Зафиксированное решение Stage 0:** исходники остаются в открытом workspace `/Users/a/Desktop/Projects/CleanFlow v1.0`, потому что перенос сломает текущую сессию Cursor. Надёжный целевой путь — `~/Developer/Projects/CleanFlow/`. Пустой каталог там уже создан во время первой проверки записи; исходники туда не копировались.

Обязательная митигация до переноса:

1. Сборка, `node_modules`, `.next`, PostgreSQL и медиа живут только в Docker named volumes `cleanflow_*`.
2. На хост Desktop не пишутся `node_modules` и `.next`.
3. Bind-mount исходников допустим.
4. Git, когда появится, тоже окажется в iCloud. Это остаточный риск: sync может трогать `.git`. Предпочтительный выход — перенос репозитория после подтверждения владельца.

Проверка ТЗ «отсутствие рабочей директории внутри iCloud Drive» остаётся **FAIL**. CONDITIONAL PASS означает только то, что документацию и последующую Docker-сборку можно вести при соблюдении митигации.

---

## 4. Инструменты и runtime

| Инструмент | Состояние 19:46 |
|---|---|
| Node.js host | v22.14.0 — только вспомогательный, не runtime приложения |
| npm host | 10.9.2 |
| Git | 2.39.5 |
| Docker Engine | 29.10.2 |
| Docker Compose | v5.8.1 |
| Node.js runtime CleanFlow | **v22.24.0** (`node:22-alpine`, `docker run` успешен) |
| PostgreSQL runtime | **16.16** (`postgres:16.16-alpine`, `postgres --version` успешен) |
| npm registry | доступен |

Все `npm install`, `next build`, Vitest и Prisma выполняются внутри Docker на Node v22.24.0.

Деньги: целые тиыны. 1 KZT = 100 тиын. Подробности: `PRICING_RULES.md`.

---

## 5. Порты

Полный скан 19:46:

- TCP `3000–3100` LISTEN: `3001`, `3005`, `3010`, `3020`, `3030`, `3040`, `3050`
- TCP `5430–5450` LISTEN: `5434`, `5435`, `5436`, `5437`

Известные владельцы:

| Порт | Сервис |
|---|---|
| 3001 | Auth UI `services-auth-frontend-1` |
| 3005 | `open-webui` |
| 3020 | `tandyr-frontend` |
| 3030 | `ai-media-studio-frontend-1` |
| 3040 | `mebelcalc-app` |
| 3050 | `prokatdesk-app` |
| 5435 | `tandyr-postgres` |
| 5436 | `mebelcalc-postgres` |
| 5437 | `prokatdesk-postgres` |
| 8001 | общий Auth Service |
| 18001 | recovery-стенд `auth00d-backend` |

Выделенные порты CleanFlow:

| Назначение | Host | Container |
|---|---|---|
| Приложение | `127.0.0.1:3060` | `3000` |
| PostgreSQL development | `127.0.0.1:5438` | `5432` |

Оба порта на 19:46 свободны. Production PostgreSQL наружу не публикуется.

---

## 6. Auth Service

| Инстанс | URL | 19:46 |
|---|---|---|
| Общий сервис | `http://127.0.0.1:8001/health` | `{"status":"ok"}` |
| Ready | `http://127.0.0.1:8001/ready` | `database: true`, `valkey: true` |
| JWKS | `/.well-known/jwks.json` | RS256, `kid=services-local-key-1` |
| Recovery | `http://127.0.0.1:18001/health` | `{"status":"ok"}` |

Статус самого Auth Service по `Auth_Service_canonical/audit/STATUS.md`: **STAGING READY**. Production Ready не заявлен. Покрытие и production SMTP/HTTPS не закрыты.

Возможности, полезные CleanFlow: регистрация, логин, сессии, JWT RS256, JWKS, RBAC проекта, audience isolation.

Ограничения:

- Нет зарегистрированного audience/project `cleanflow`.
- Создание проекта меняет данные общего Auth Service и требует отдельного согласования.
- JWT сам по себе не даёт мгновенный revoke без проверки сессии.
- Tenant-роли клининговой компании живут в CleanFlow `tenant_memberships`.

**Зафиксированное решение Stage 0:**

- Shared Auth Service не изменять.
- Реализовать адаптер `AUTH_MODE=auth_service` (JWKS, `iss`, `aud`, `exp`, `sub`).
- Development default: `AUTH_MODE=local` — минимальная cookie-сессия заранее созданного владельца, без публичной регистрации и без второй identity-платформы.
- Production fail-fast, если `AUTH_MODE` не `auth_service` или не заданы JWKS/audience.
- Включение `auth_service` — после согласования audience `cleanflow`.

Публичная визитка авторизации посетителя не требует.

---

## 7. Решение gate

Stage 0 документально закрыт. Ресурсоёмкая разработка Stage 1 допускается в текущей директории только через Docker named volumes.

Запрещено:

- удалять чужие контейнеры, volumes и проекты;
- изменять Auth Service и прочие общие сервисы;
- публиковать PostgreSQL в production;
- хранить секреты в репозитории;
- писать `node_modules` / `.next` / данные БД на iCloud Desktop вне Docker volume;
- начинать MVP-B до проверки MVP-A.

Остаточные риски: iCloud FAIL, Git identity отсутствует, сборка CleanFlow ещё не выполнялась, Auth audience не согласован.
