# Правила оценки длительности (Duration Engine)

Модуль детерминированный. Коэффициенты seed демонстрационные и редактируются компанией.

Клиенту показывается ориентир в минутах. Точное время окончания не обещается.

## 1. Вход

- вид услуги и её `duration_rules` версии;
- площадь, санузлы, комнаты — только если услуга их учитывает;
- `complexityCode`;
- допуслуги и количества;
- размер бригады: для публичного Quote MVP-A используется `plannedCrewSize` услуги, default `2`;
- prep, buffer, travel — из правил tenant/услуги.

Фактическое время пишется отдельно после выполнения в MVP-B/C.

## 2. Формула

Все промежуточные величины — целые минуты. Деление — half up.

```text
areaPart        = areaM2 × minutesPerM2
bathroomPart    = bathrooms × minutesPerBathroom
roomPart        = rooms × minutesPerRoom
addonPart       = Σ (addon.extraMinutes × chargeableQty)
basePersonMin   = areaPart + bathroomPart + roomPart + addonPart
workPersonMin   = max(minPersonMinutes, halfUpDiv(basePersonMin × complexityBps, 10000))

crewSize        = max(1, plannedCrewSize)
efficiencyBps   = crewEfficiencyBps(crewSize, service)     # 10000 = 1.00, пример для 2 человек: 9000
denom           = crewSize × efficiencyBps
rawMinutes      = halfUpDiv(workPersonMin × 10000, denom)

plannedMinutes  = max(minDurationMinutes, rawMinutes + prepMinutes + bufferMinutes)
slotMinutes     = plannedMinutes + travelMinutes
```

`crewEfficiencyBps` зависит от размера бригады и вида работ. Линейное «поделить на число людей» без efficiency запрещено.

## 3. Seed MVP-A

| Услуга | min/м² | min/санузел | min/комната | crew | efficiency 2 чел | prep | buffer | min duration |
|---|---|---|---|---|---|---|---|---|
| Поддерживающая | 2 | 15 | 5 | 2 | 9000 | 15 | 15 | 90 |
| Генеральная | 4 | 25 | 8 | 2 | 9000 | 20 | 20 | 150 |
| После ремонта | 6 | 30 | 10 | 3 | 8500 | 25 | 30 | 180 |
| Офис | 2 | 15 | 0 | 2 | 9000 | 15 | 15 | 90 |

Travel для публичного ориентира MVP-A: `0`, поле слота появится в календаре MVP-B.

## 4. Контрольный пример ТЗ

```text
workPersonMin = 480
crewSize = 2
efficiencyBps = 9000
rawMinutes = halfUpDiv(480 × 10000, 18000) = halfUpDiv(4 800 000, 18000) = 267
buffer = 30
planned = 297
```

Совпадает с демонстрационным расчётом ТЗ.

## 5. Связь с Quote

Quote хранит `estimatedDurationMinutes = plannedMinutes` на момент расчёта и версию duration rules. Смена правил не меняет уже сохранённый Quote.
