# Auth Integration Contract — Stage 0.1E

**Статус документа:** спецификация PASS  
**Live integration Auth Service:** DEFERRED  
**Auth Service status:** STAGING READY, не Production Ready  
**Audience/project `cleanflow`:** не создавался

Shared Auth Service не изменялся.

## Режимы

```text
AUTH_MODE=mock
AUTH_MODE=dev_stub
AUTH_MODE=auth_service
```

| Mode | Где разрешён | Назначение |
|---|---|---|
| `mock` | только automated tests | фиксированные identity для unit/integration |
| `dev_stub` | только development | админ UI и RBAC без изменения общего Auth Service |
| `auth_service` | единственный production mode | проверка JWT общего Auth Service |

`AUTH_MODE=local` из Stage 0 **отменён**. Хранение паролей, регистрация, password reset, собственный JWT issuer и refresh tokens не реализуются.

## `dev_stub`

- Включается только при `NODE_ENV=development` и явном `AUTH_MODE=dev_stub`.
- Выдаёт серверную HttpOnly cookie-сессию заранее заданного development actor.
- Actor связан с `external_identities(issuer='dev_stub', subject=...)` и `tenant_memberships`.
- Не является production login.
- Production process обязан завершиться с ошибкой, если видит `mock` или `dev_stub`.

## `auth_service`

Проверки access token:

- JWKS
- RS256 only
- issuer
- audience
- exp
- nbf, если claim присутствует
- project membership
- role
- tenant membership в CleanFlow

Email не является неизменяемым идентификатором. Связь identity:

```text
external_identities.issuer + external_identities.subject
```

`subject` = JWT `sub`. Tenant-роли клининговой компании хранятся в CleanFlow, не принимаются на веру только из клиентского запроса.

## Production fail-fast

Процесс не стартует, если:

- `AUTH_MODE` = `mock` или `dev_stub`
- отсутствует issuer
- отсутствует audience
- отсутствует JWKS URL/config
- используется небезопасная конфигурация (например отключённая проверка audience)

## AuthAdapter

```typescript
interface AuthAdapter {
  authenticate(request: Request): Promise<AuthPrincipal | null>;
  requirePrincipal(request: Request): Promise<AuthPrincipal>;
}

interface AuthPrincipal {
  issuer: string;
  subject: string;
  sessionId?: string;
}
```

Авторизация tenant/RBAC выполняется после адаптера сервисом membership, не внутри UI.

## Фактически подтверждено на Stage 0.1

| Проверка | Результат |
|---|---|
| `GET http://127.0.0.1:8001/health` | 200 `{"status":"ok"}` |
| `GET http://127.0.0.1:8001/ready` | 200 database/valkey true |
| JWKS | RS256, kid `services-local-key-1` |
| `GET http://127.0.0.1:18001/health` | 200 |
| STATUS.md | STAGING READY |

## Ожидает отдельного согласования

- создание audience/project `cleanflow`;
- выдача пользователей и membership в общем Auth Service;
- live login через Auth Service;
- session introspection / мгновенный revoke;
- production HTTPS/SMTP Auth Service.

До согласования MVP-A разрабатывается на `dev_stub` в development и `mock` в тестах. Это DEFERRED integration, не PASS live auth.
