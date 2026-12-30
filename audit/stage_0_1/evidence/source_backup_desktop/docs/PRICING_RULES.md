# Правила расчёта стоимости (Pricing Engine)

Документ задаёт единственную расчётную модель MVP. Seed-тарифы демонстрационные.

Все окончательные суммы считает backend. Frontend показывает серверный Quote.

## 1. Деньги и коэффициенты

- Деньги хранятся и считаются в целых тиынах: `1 KZT = 100 тиын`.
- JSON API передаёт суммы **только** целым числом тиын в полях `*Tiyn`. Строка KZT допустима лишь как готовое отображение `*Display`, сервер её заново не парсит как вход расчёта.
- `number` IEEE-754 для денег запрещён. В TypeScript — `bigint` или decimal-integer через `NUMERIC(18,0)`.
- Коэффициенты хранятся в базисных пунктах: `10000 = 1.00`, `12500 = 1.25`.
- Деление выполняется один раз в конце шага по правилу **half up** к ближайшему тиыну:

```text
halfUpDiv(n, d) = (n + d/2) / d     # целочисленно, d > 0, n >= 0
```

- Отрицательный итог запрещён. Итог = `max(0, total)`.

## 2. Единицы тарификации

| Код | `requestedQty` |
|---|---|
| `PER_SQUARE_METER` | площадь, м², целое ≥ 1 |
| `PER_ROOM` | комнаты, целое ≥ 1 |
| `PER_WINDOW` | окна, целое ≥ 1 |
| `PER_ITEM` | предметы, целое ≥ 1 |
| `PER_SEAT` | места, целое ≥ 1 |
| `PER_HOUR` | часы, целое ≥ 1 |
| `FIXED_PRICE` | `1` |
| `INDIVIDUAL_QUOTE` | денежный Quote не строится |

Дробная площадь на входе отклоняется. Для `INDIVIDUAL_QUOTE` создаётся заявка без `totalTiyn`, UI пишет «Стоимость после осмотра».

## 3. Вход расчёта

Сервер берёт `tenantId` из slug. Клиент передаёт:

- `serviceId`
- параметры объекта, которые услуга объявила ценообразующими
- `complexityCode`
- список `{ addonId, quantity }`
- `zoneCode` при наличии зон
- `urgency` boolean
- `travelRequired` boolean

Произвольный коэффициент и сумма с клиента отвергаются.

## 4. Единственный порядок правил

Порядок одинаков для всех tenant. Компания меняет величины версии прайса.

```text
1. Взять активную опубликованную pricing_version этого tenant.
   Нет версии → ошибка PRICING_VERSION_MISSING.

2. Отклонить несовместимые и неизвестные addonId.

3. billableQty = max(requestedQty, service.minQty)

4. rawBase = billableQty × unitPriceTiyn × complexityBps
   baseBeforeMin = halfUpDiv(rawBase, 10000)

5. baseAmount = max(service.minPriceTiyn, baseBeforeMin)

6. Для каждой допуслуги:
     addonQty = max(requestedQty, addon.minQty)
     includedQty = объём, уже входящий в основную услугу
     chargeableQty = max(0, addonQty - includedQty)
     addonAmount = chargeableQty × addon.unitPriceTiyn
     если chargeableQty = 0 → строка included, сумма 0

7. extras = сумма addonAmount

8. travelFee, urgencyFee, remotenessFee берутся из версии прайса, иначе 0

9. subtotal = baseAmount + extras + travelFee + urgencyFee + remotenessFee

10. Скидки версии, в порядке sortOrder:
      percent: subtotal = subtotal - halfUpDiv(subtotal × percentBps, 10000)
      fixed:   subtotal = subtotal - discountTiyn
      после каждой скидки subtotal = max(0, subtotal)

11. Если задан tenant.minOrderTiyn:
      subtotal = max(tenant.minOrderTiyn, subtotal)
    Минимум заказа — пол после скидок. Скидка не может опустить чек ниже этого пола.

12. Округление итога, один раз:
      none:            total = subtotal
      nearest_1_kzt:   total = halfUpDiv(subtotal, 100) × 100
      nearest_10_kzt:  total = halfUpDiv(subtotal, 1000) × 1000
      nearest_100_kzt: total = halfUpDiv(subtotal, 10000) × 10000

13. totalTiyn = max(0, total)
```

Seed default rounding: `nearest_1_kzt`.

Минимум услуги применяется к основной работе до допуслуг и сборов. Минимум заказа применяется после скидок.

## 5. Пример

Поддерживающая уборка, 40 м², complexity `10000`, unit `35000` тиын, min услуги `800000` тиын, 4 окна сверх включённого объёма по `70000` тиын, без скидок, rounding `nearest_1_kzt`.

```text
billableQty = 40
baseBeforeMin = halfUpDiv(40 × 35000 × 10000, 10000) = 1 400 000 тиын = 14 000 KZT
baseAmount = max(800 000, 1 400 000) = 1 400 000
extras = 4 × 70 000 = 280 000
subtotal = 1 680 000
totalTiyn = 1 680 000
```

Площадь 10 м²:

```text
baseBeforeMin = 350 000
baseAmount = max(800 000, 350 000) = 800 000
```

Скидка 10% после subtotal 1 680 000:

```text
discount = halfUpDiv(1 680 000 × 1000, 10000) = 168 000
subtotal = 1 512 000
```

## 6. Quote

Успешный расчёт сохраняет quoteId, tenantId, pricingVersion, входы, bps, скидки, строки, `totalTiyn`, `estimatedDurationMinutes`, `createdAt`, `expiresAt`.

Seed TTL: 24 часа.

Новые параметры → новый Quote, предыдущий `SUPERSEDED`. Просроченный, чужой или superseded Quote в заявку не принимается.

Смена прайса публикует новую версию. Старые Quote и согласованные суммы не пересчитываются.

Если менеджер меняет объём после осмотра: новая версия предложения, причина, показ клиенту, подтверждение, история. Скрытое повышение запрещено.

## 7. Seed-тарифы

| Услуга | unitPrice |
|---|---|
| Поддерживающая | 350 KZT/м² = 35000 тиын |
| Генеральная | 650 KZT/м² = 65000 тиын |
| После ремонта | 950 KZT/м² = 95000 тиын |
| Офис | 300 KZT/м² = 30000 тиын |

## 8. Запрещено

- Считать итог в браузере как источник истины.
- Принимать `totalTiyn` от клиента.
- Вызывать AI API.
- Считать WhatsApp-клик заказом.
- Подтверждать дату силами Pricing Engine.
