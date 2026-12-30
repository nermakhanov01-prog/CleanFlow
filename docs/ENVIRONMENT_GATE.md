# Environment Gate — Stage 0.1B

**Canonical workspace:** `/Users/a/Developer/Projects/CleanFlow`  
**Captured:** 2026-12-29T19:51:48+0500  
**Evidence dir:** `audit/stage_0_1/evidence/`

Количество контейнеров — снимок момента, не постоянная характеристика.

Работоспособность ProkatDesk/MebelCalc **не** является доказательством CleanFlow.

## Разделение статусов

| Слой | Статус |
|---|---|
| Environment capability | PASS |
| Dependency compatibility (images arch/runtime) | PASS |
| Application build | NOT TESTED |
| Application runtime | NOT TESTED |
| Application tests | NOT TESTED / DEFERRED TO STAGE 1 |

## Результаты

| Проверка | Команда | Timestamp | Факт | Статус | Ограничения |
|---|---|---|---|---|---|
| Disk | `df -h /System/Volumes/Data` | 19:51:48 | 688 GiB free / 926 GiB | PASS | снимок |
| CPU/RAM | `sysctl machdep.cpu.brand_string hw.ncpu hw.memsize` | 19:51:48 | M5 Pro, 15, 24 GiB | PASS | |
| macOS | `sw_vers` | 19:51:48 | 26.6.2 | PASS | |
| Docker Engine | `docker version` | 19:51:48 | 29.10.2 | PASS | |
| Compose | `docker compose version` | 19:51:48 | v5.8.1 | PASS | |
| Context | `docker context ls` | 19:51:48 | desktop-linux active | PASS | |
| Node host | `node --version` | 19:51:49 | v22.14.0 | PASS | не runtime приложения |
| npm host | `npm --version` | 19:51:49 | 10.9.2 | PASS | |
| Git | `git --version` | 19:51:49 | 2.39.5 | PASS | identity отсутствует |
| Node container | `docker run --rm node:22-alpine node --version` | 19:51:50 | v22.24.0 aarch64 | PASS | tag mutable, digest locked |
| Postgres container | `docker run --rm postgres:16.16-alpine postgres --version` | 19:51:51 | 16.16 aarch64 | PASS | |
| Docker registry | `curl https://registry-1.docker.io/v2/` | 19:51:51 | HTTP 401 UNAUTHORIZED | PASS | registry reachable, pull не выполнялся |
| npm registry | `npm ping` | 19:51:52 | PONG 389ms | PASS | |
| Images present | `docker image inspect` | 19:51:50 | node + postgres local | PASS | не обновлялись |
| Arch match | inspect + `uname -m` | 19:51:51 | arm64/aarch64 | PASS | |
| Write canonical | create/read/modify/delete | 19:51:35 / 19:51:54 | write_ok | PASS | |
| iCloud canonical | realpath + xattr | 19:51:35 | вне Desktop/iCloud | PASS | |
| Port 3060 | `lsof` | 19:51:53 | FREE | PASS | |
| Port 5438 | `lsof` | 19:51:53 | FREE | PASS | |
| Port 8001 | `lsof` | 19:51:53 | LISTEN Auth | PASS | чужой сервис, не занимать |
| Port 18001 | `lsof` | 19:51:53 | LISTEN auth00d | PASS | |
| Port 3005 | `lsof` | 19:51:53 | LISTEN open-webui | PASS | конфликт учтён |
| Port 3040 | `lsof` | 19:51:53 | LISTEN mebelcalc | PASS | |
| Port 5436 | `lsof` | 19:51:53 | LISTEN mebelcalc pg | PASS | |
| All listen TCP | `lsof -nP -iTCP -sTCP:LISTEN` | 19:51:54 | см. `listening_tcp_ports_unique.txt` | PASS | полный список в evidence |
| Published Docker ports | `docker ps` | 19:51:53 | см. `docker_ps.txt` | PASS | снимок running=52 all=68 |
| Auth health | curl `:8001/health` `/ready` JWKS | 19:51:54 | 200, RS256 | PASS | live app integration DEFERRED |

Выделенные порты CleanFlow: `127.0.0.1:3060`, `127.0.0.1:5438`.

Чужие контейнеры не останавливались. Images/volumes не удалялись. Prune не выполнялся.
