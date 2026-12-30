# Pricing Contract — Stage 0.1G

Статус спецификации: закрыт для реализации.  
Статус движка и golden tests: **NOT TESTED**.

## Деньги

Внутреннее хранение:

```text
PostgreSQL BIGINT
Integer minor units
KZT
1 тенге = 100 тиынов
```

API:

```typescript
interface Money {
  currency: "KZT";
  amountMinor: string;
}
```

JSON не передаёт деньги как `number`. Floating point запрещён. Frontend итог не принимается.

## Коэффициенты и округление

```text
10000 bps = 100%
12500 bps = 125%
15000 bps = 150%
ROUND_HALF_UP
halfUpDiv(n, d) = (n + floor(d/2)) / d
```

Допустимый complexity: `10000…30000`. Иное → `COMPLEXITY_INVALID`.

## Количество

- Целые единицы (`PER_ROOM`, `PER_WINDOW`, …): scale `1`, дробь отвергается.
- Площадь: fixed-point scale `100` (сотые м²). `"40.50"` → `4050`.
- Часы: scale `100`.
- Нормализация: parse → reject negative/zero/overflow → `billable = max(requested, minQty)`.

## Порядок операций

1. Нормализация количества.
2. Базовая стоимость: `halfUpDiv(billableScaled * unitPriceMinor, scale)`.
3. Коэффициент сложности: `halfUpDiv(rawBase * complexityBps, 10000)`.
4. Минимальная стоимость основной услуги: `max(minService, afterComplexity)`.
5. Дополнительные услуги.
6. Доплата за срочность.
7. Транспортная доплата (`travel + remoteness`).
8. Разрешённые скидки.
9. Минимальная итоговая стоимость заказа.
10. Окончательная детализация.

`minService` и `minOrder` — разные параметры.

Если шаг 9 увеличивает сумму, в детализации отдельная строка `ORDER_MINIMUM_ADJUSTMENT`.

Скидки не опускают итог ниже `minOrder`. До шага 9 сумма может стать `0`.

## Допуслуги

`chargeableQty = max(0, max(qty, minQty) - includedQty)`  
`amount = chargeableQty * unitPriceMinor`

Несовместимая услуга → `ADDON_INCOMPATIBLE`.  
Работа в пределах включённого объёма не тарифицируется повторно.

## Срочность и транспорт

MVP-A: фиксированные суммы версии прайса, иначе `0`. Процентная срочность в MVP-A не используется.

## Скидки

Для каждой процентной скидки:

- база: сумма после шага 7;
- порядок по умолчанию: скидки не суммируются;
- момент округления: half up сразу при вычислении суммы скидки;
- диапазон percent: `0…10000` bps;
- совместимость: при нескольких auto/requested скидках применяется одна с максимальной суммой скидки; при равенстве — меньший `id`.

Совместное применение только при `discountStacking=true`: сначала процентные по `sortOrder`, затем фиксированные, каждая от текущей суммы.

Клиент не назначает себе скидку постоянного клиента. Неразрешённый id → `DISCOUNT_NOT_ALLOWED`.

Фиксированная скидка больше текущей суммы обрезается до текущей суммы, итог `0`, затем может примениться `minOrder`.

## Ошибки

`ZERO_QUANTITY`, `NEGATIVE_QUANTITY`, `NEGATIVE_PRICE`, `COMPLEXITY_INVALID`, `ADDON_INCOMPATIBLE`, `DISCOUNT_NOT_ALLOWED`, `PRICING_VERSION_NOT_ACTIVE`, `QUOTE_EXPIRED`, `QUOTE_INPUT_MISMATCH`, `QUOTE_ALREADY_USED`, `INDIVIDUAL_QUOTE`, `AMOUNT_OVERFLOW`.

`INDIVIDUAL_QUOTE` не возвращает выдуманный `amountMinor`.

## Quote

Пересчёт с новыми параметрами создаёт новый Quote, старый `SUPERSEDED`. Lead может ссылаться только на свой непросроченный Quote с совпадающими входами. Один Quote — не больше одной заявки.

Смена опубликованного прайса не меняет сохранённый Quote.

Golden vectors: `docs/PRICING_TEST_VECTORS.json` — 32 примера, статус NOT TESTED.
