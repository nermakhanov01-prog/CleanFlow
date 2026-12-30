# Runtime Lock — Stage 0.1C

**Captured:** 2026-12-29T19:51:48+0500 … 19:51:54+0500  
**Статус фиксации версий:** PASS  
**Статус сборки приложения:** NOT TESTED

`node:22-alpine` и `postgres:16.16-alpine` не считаются неизменяемыми тегами. Stage 1 обязан пиновать digest.

Существующие локальные images принудительно не обновлялись. `docker pull` не выполнялся.

## Host

| Компонент | Факт | Evidence |
|---|---|---|
| macOS | 26.6.2 (25G83), Darwin 25.6.0 arm64 | `sw_vers.txt`, `uname.txt` |
| CPU | Apple M5 Pro, 15 cores, 24 GiB | `cpu.txt` |
| Node.js host | v22.14.0 | `host_node.txt` |
| npm host | 10.9.2 | `host_npm.txt` |
| Git | 2.39.5 (Apple Git-154) | `host_git.txt` |
| Docker Engine | 29.10.2, linux/arm64 server, darwin/arm64 client | `docker_version.txt` |
| Docker Compose | v5.8.1 | `docker_compose_version.txt` |
| Docker context | `desktop-linux` (`unix:///Users/a/.docker/run/docker.sock`) | `docker_context.txt` |

Host Node не является runtime CleanFlow.

## Docker Node

| Поле | Значение |
|---|---|
| Tag | `node:22-alpine` |
| Image ID | `sha256:83d923b3c7447fd998cbada9d918d67f64efc7375a104f4ce681f0e8cd496400` |
| Repo digest | `node@sha256:83d923b3c7447fd998cbada9d918d67f64efc7375a104f4ce681f0e8cd496400` |
| Architecture | arm64 / container `aarch64` |
| OS | linux |
| Created | 2026-12-16T03:17:58Z |
| Runtime `node --version` | v22.24.0 |
| Runtime `npm --version` | 10.9.9 |

## Docker PostgreSQL

| Поле | Значение |
|---|---|
| Tag | `postgres:16.16-alpine` |
| Image ID | `sha256:e7642ac3e515e24afb33f63eb6a21f3326e4c0ae6110129f5ef206ee48502c93` |
| Repo digest | `postgres@sha256:e7642ac3e515e24afb33f63eb6a21f3326e4c0ae6110129f5ef206ee48502c93` |
| Architecture | arm64 / container `aarch64` |
| Runtime | PostgreSQL 16.16 on aarch64-unknown-linux-musl |

Совместимость architecture host/images: arm64 = PASS.

## Стратегия воспроизводимой сборки

Stage 1 Dockerfile и Compose:

```text
FROM node:22-alpine@sha256:83d923b3c7447fd998cbada9d918d67f64efc7375a104f4ce681f0e8cd496400
image: postgres:16.16-alpine@sha256:e7642ac3e515e24afb33f63eb6a21f3326e4c0ae6110129f5ef206ee48502c93
```

Дополнительно:

- `package-lock.json` обязателен;
- production install: `npm ci`;
- запрещён `latest`;
- если digest локального image изменится, Stage 1 останавливается и lock обновляется отдельным решением;
- общие images других проектов не пересобираются и не prune.

## Что не проверено

- Application build: NOT TESTED
- Application runtime: NOT TESTED
- Application tests: NOT TESTED
