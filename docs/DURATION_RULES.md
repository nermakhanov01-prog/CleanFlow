# Duration Contract — Stage 0.1H

Статус спецификации: закрыт.  
Статус движка и vectors: **NOT TESTED**.

Stage Duration Engine остаётся Stage 9 по исходному ТЗ. Решение не переносить его на другой Stage зафиксировано в `REQUIREMENTS_TRACEABILITY.md`.

## Единицы

- время: целые минуты;
- площадь: scale 100;
- complexity/efficiency: bps;
- crewSize: целое ≥ 1.

## Модель

```text
WorkloadMinutes =
    FixedWorkMinutes
    + halfUp(AreaScaled × MinutesPerSquareMeter / areaScale)
    + Bathrooms × MinutesPerBathroom
    + Rooms × MinutesPerRoom     # только если roomsAdditive=true
    + Sum(AddonQuantity × AddonWorkMinutes)
```

Двойной учёт площади и комнат запрещён. Default `roomsAdditive=false`: комнаты хранятся как параметр объекта, минуты комнат = 0.

```text
AdjustedWorkload = halfUp(WorkloadMinutes × ComplexityBps / 10000)

EffectiveTeamCapacityBps = crewSize × efficiencyBps

core = ceil(AdjustedWorkload × 10000 / EffectiveTeamCapacityBps)

EstimatedDuration = core + SetupMinutes + CleanupMinutes

ReservedDuration = max(MinimumDuration, EstimatedDuration) + SchedulingBufferMinutes

SlotMinutes = ReservedDuration + TravelMinutes
```

Travel учитывается один раз и только при планировании между заказами. Внутри setup/cleanup/workload повторно не входит.

Удвоение сотрудников не обязано сокращать время вдвое: `efficiencyBps` задаётся для размера бригады.

## Ограничения

| Параметр | Правило |
|---|---|
| crewSize = 0 | `CREW_SIZE_INVALID` |
| complexity вне 10000…30000 | `COMPLEXITY_INVALID` |
| отрицательные количества | `NEGATIVE_QUANTITY` |
| отсутствующие optional bathrooms/rooms | 0 |
| max area | 100000.00 м² |
| efficiencyBps | 1…10000 |

Публичный Quote MVP-A использует `plannedCrewSize` услуги и показывает только **ориентировочную** `EstimatedDuration`.  
MVP-B резервирует слот по **подтверждённой** длительности менеджера/правил, snapshot версии сохраняется.

`estimatedDurationMinutes` и `confirmedDurationMinutes` хранятся раздельно. Quote/Order держат `durationRulesVersion`.

Контрольный пример: 480 / (2 × 0.90) → ceil 267, buffer 30, reserved 297.

Vectors: `docs/DURATION_TEST_VECTORS.json` — 16 примеров, NOT TESTED.
