#!/usr/bin/env python3
"""Generate Stage 0.1 pricing and duration golden vectors.

These files are specifications. They are not executed engine tests.
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"


def half_up_div(n: int, d: int) -> int:
    if d <= 0:
        raise ValueError("divisor")
    if n < 0:
        raise ValueError("negative")
    return (n + d // 2) // d


def ceil_div(n: int, d: int) -> int:
    if d <= 0:
        raise ValueError("divisor")
    return (n + d - 1) // d


def money(amount: int) -> dict:
    return {"currency": "KZT", "amountMinor": str(amount)}


def price_quote(inp: dict) -> dict:
    err = None
    if inp.get("pricingMode") == "INDIVIDUAL_QUOTE":
        return {
            "ok": False,
            "error": "INDIVIDUAL_QUOTE",
            "total": None,
            "intermediate": {},
        }
    if inp.get("pricingVersionActive") is False:
        return {"ok": False, "error": "PRICING_VERSION_NOT_ACTIVE", "total": None, "intermediate": {}}
    if inp.get("quoteReuse") == "EXPIRED":
        return {"ok": False, "error": "QUOTE_EXPIRED", "total": None, "intermediate": {}}
    if inp.get("quoteReuse") == "INPUT_MISMATCH":
        return {"ok": False, "error": "QUOTE_INPUT_MISMATCH", "total": None, "intermediate": {}}
    if inp.get("quoteReuse") == "ALREADY_USED":
        return {"ok": False, "error": "QUOTE_ALREADY_USED", "total": None, "intermediate": {}}

    unit = inp["unitPriceMinor"]
    if unit < 0:
        return {"ok": False, "error": "NEGATIVE_PRICE", "total": None, "intermediate": {}}

    scale = inp.get("quantityScale", 1)
    qty_scaled = inp["quantityScaled"]
    if qty_scaled < 0:
        return {"ok": False, "error": "NEGATIVE_QUANTITY", "total": None, "intermediate": {}}
    if qty_scaled == 0:
        return {"ok": False, "error": "ZERO_QUANTITY", "total": None, "intermediate": {}}
    if qty_scaled > inp.get("maxQuantityScaled", 1_000_000_000):
        return {"ok": False, "error": "QUANTITY_OVERFLOW", "total": None, "intermediate": {}}

    min_qty_scaled = inp.get("minQuantityScaled", scale)
    billable = max(qty_scaled, min_qty_scaled)
    raw_base = half_up_div(billable * unit, scale)

    complexity = inp.get("complexityBps", 10000)
    if complexity < 10000 or complexity > 30000:
        return {"ok": False, "error": "COMPLEXITY_INVALID", "total": None, "intermediate": {}}
    after_complexity = half_up_div(raw_base * complexity, 10000)
    min_service = inp.get("minServiceMinor", 0)
    base = max(min_service, after_complexity)

    extras = 0
    addon_lines = []
    for addon in inp.get("addons", []):
        if addon.get("compatible") is False:
            return {"ok": False, "error": "ADDON_INCOMPATIBLE", "total": None, "intermediate": {}}
        if addon["unitPriceMinor"] < 0:
            return {"ok": False, "error": "NEGATIVE_PRICE", "total": None, "intermediate": {}}
        qty = addon["quantity"]
        if qty < 0:
            return {"ok": False, "error": "NEGATIVE_QUANTITY", "total": None, "intermediate": {}}
        included = addon.get("includedQty", 0)
        chargeable = max(0, max(qty, addon.get("minQty", 0)) - included)
        amount = chargeable * addon["unitPriceMinor"]
        extras += amount
        addon_lines.append({"id": addon["id"], "chargeableQty": chargeable, "amountMinor": str(amount)})

    urgency = inp.get("urgencyFeeMinor", 0) if inp.get("urgency") else 0
    travel = inp.get("travelFeeMinor", 0)
    remoteness = inp.get("remotenessFeeMinor", 0)
    if min(urgency, travel, remoteness) < 0:
        return {"ok": False, "error": "NEGATIVE_PRICE", "total": None, "intermediate": {}}

    after_fees = base + extras + urgency + travel + remoteness

    discounts = inp.get("discounts", [])
    requested = inp.get("requestedDiscountIds", [])
    allowed = {d["id"]: d for d in discounts if d.get("allowed", True)}
    for rid in requested:
        if rid not in allowed:
            return {"ok": False, "error": "DISCOUNT_NOT_ALLOWED", "total": None, "intermediate": {}}

    eligible = [allowed[i] for i in requested] if requested else [d for d in discounts if d.get("autoApply")]
    applied = []
    discount_total = 0
    stack = inp.get("discountStacking", False)
    if eligible:
        if stack:
            chosen = eligible
        else:
            def value(d):
                if d["type"] == "PERCENT":
                    return half_up_div(after_fees * d["percentBps"], 10000)
                return d["amountMinor"]
            chosen = [max(eligible, key=value)]
        running = after_fees
        for d in chosen:
            if d["type"] == "PERCENT":
                if d["percentBps"] < 0 or d["percentBps"] > 10000:
                    return {"ok": False, "error": "DISCOUNT_INVALID", "total": None, "intermediate": {}}
                amt = half_up_div(running * d["percentBps"], 10000)
            else:
                if d["amountMinor"] < 0:
                    return {"ok": False, "error": "DISCOUNT_INVALID", "total": None, "intermediate": {}}
                amt = d["amountMinor"]
            amt = min(amt, running)
            running -= amt
            discount_total += amt
            applied.append({"id": d["id"], "amountMinor": str(amt)})
        after_discount = running
    else:
        after_discount = after_fees

    min_order = inp.get("minOrderMinor", 0)
    adjustment = 0
    total = after_discount
    if total < min_order:
        adjustment = min_order - total
        total = min_order

    if total > 9_223_372_036_854_775_807 or after_fees > 9_223_372_036_854_775_807:
        return {"ok": False, "error": "AMOUNT_OVERFLOW", "total": None, "intermediate": {}}

    return {
        "ok": True,
        "error": None,
        "intermediate": {
            "billableQuantityScaled": billable,
            "rawBaseMinor": str(raw_base),
            "afterComplexityMinor": str(after_complexity),
            "baseAmountMinor": str(base),
            "extrasMinor": str(extras),
            "urgencyFeeMinor": str(urgency),
            "travelFeeMinor": str(travel),
            "remotenessFeeMinor": str(remoteness),
            "afterFeesMinor": str(after_fees),
            "appliedDiscounts": applied,
            "discountTotalMinor": str(discount_total),
            "afterDiscountMinor": str(after_discount),
            "minOrderAdjustmentMinor": str(adjustment),
            "addonLines": addon_lines,
        },
        "total": money(total),
    }


def duration_estimate(inp: dict) -> dict:
    if inp.get("crewSize", 0) <= 0:
        return {"ok": False, "error": "CREW_SIZE_INVALID", "intermediate": {}, "estimated": None, "reserved": None}
    complexity = inp.get("complexityBps", 10000)
    if complexity < 10000 or complexity > 30000:
        return {"ok": False, "error": "COMPLEXITY_INVALID", "intermediate": {}, "estimated": None, "reserved": None}
    area_scaled = inp.get("areaScaled", 0)
    if area_scaled < 0 or inp.get("bathrooms", 0) < 0 or inp.get("rooms", 0) < 0:
        return {"ok": False, "error": "NEGATIVE_QUANTITY", "intermediate": {}, "estimated": None, "reserved": None}

    area_part = half_up_div(area_scaled * inp.get("minutesPerSquareMeter", 0), inp.get("areaScale", 100))
    bath_part = inp.get("bathrooms", 0) * inp.get("minutesPerBathroom", 0)
    room_minutes = inp.get("minutesPerRoom", 0) if inp.get("roomsAdditive", False) else 0
    room_part = inp.get("rooms", 0) * room_minutes
    addon_part = 0
    for addon in inp.get("addons", []):
        if addon.get("quantity", 0) < 0:
            return {"ok": False, "error": "NEGATIVE_QUANTITY", "intermediate": {}, "estimated": None, "reserved": None}
        addon_part += addon["quantity"] * addon["workMinutes"]
    workload = (
        inp.get("fixedWorkMinutes", 0)
        + area_part
        + bath_part
        + room_part
        + addon_part
    )
    workload = max(workload, inp.get("minWorkloadMinutes", 0))
    adjusted = half_up_div(workload * complexity, 10000)
    efficiency = inp.get("efficiencyBps", 10000)
    if efficiency <= 0:
        return {"ok": False, "error": "EFFICIENCY_INVALID", "intermediate": {}, "estimated": None, "reserved": None}
    capacity_bps = inp["crewSize"] * efficiency
    core = ceil_div(adjusted * 10000, capacity_bps)
    estimated = core + inp.get("setupMinutes", 0) + inp.get("cleanupMinutes", 0)
    reserved = max(inp.get("minimumDurationMinutes", 0), estimated) + inp.get("schedulingBufferMinutes", 0)
    travel = inp.get("travelMinutes", 0)
    return {
        "ok": True,
        "error": None,
        "intermediate": {
            "areaPart": area_part,
            "bathroomPart": bath_part,
            "roomPart": room_part,
            "addonPart": addon_part,
            "workloadMinutes": workload,
            "adjustedWorkload": adjusted,
            "coreDuration": core,
            "travelMinutesSeparate": travel,
        },
        "estimatedDurationMinutes": estimated,
        "reservedDurationMinutes": reserved,
        "slotMinutes": reserved + travel,
    }


PRICING_CASES = [
    {"id": "P01", "name": "regular_cleaning", "input": {"quantityScaled": 40, "quantityScale": 1, "unitPriceMinor": 35000, "minServiceMinor": 800000}},
    {"id": "P02", "name": "fractional_area", "input": {"quantityScaled": 4050, "quantityScale": 100, "unitPriceMinor": 35000, "minQuantityScaled": 100, "minServiceMinor": 0}},
    {"id": "P03", "name": "minimum_service_price", "input": {"quantityScaled": 10, "quantityScale": 1, "unitPriceMinor": 35000, "minServiceMinor": 800000}},
    {"id": "P04", "name": "minimum_order_price", "input": {"quantityScaled": 10, "quantityScale": 1, "unitPriceMinor": 35000, "minServiceMinor": 0, "minOrderMinor": 1000000}},
    {"id": "P05", "name": "complexity_factor", "input": {"quantityScaled": 40, "quantityScale": 1, "unitPriceMinor": 35000, "complexityBps": 12500}},
    {"id": "P06", "name": "one_addon", "input": {"quantityScaled": 40, "quantityScale": 1, "unitPriceMinor": 35000, "addons": [{"id": "windows", "quantity": 4, "unitPriceMinor": 70000, "includedQty": 0}]}},
    {"id": "P07", "name": "several_addons", "input": {"quantityScaled": 40, "quantityScale": 1, "unitPriceMinor": 35000, "addons": [{"id": "windows", "quantity": 4, "unitPriceMinor": 70000}, {"id": "oven", "quantity": 1, "unitPriceMinor": 400000}]}},
    {"id": "P08", "name": "urgency", "input": {"quantityScaled": 40, "quantityScale": 1, "unitPriceMinor": 35000, "urgency": True, "urgencyFeeMinor": 300000}},
    {"id": "P09", "name": "travel", "input": {"quantityScaled": 40, "quantityScale": 1, "unitPriceMinor": 35000, "travelFeeMinor": 200000, "remotenessFeeMinor": 150000}},
    {"id": "P10", "name": "percent_discount", "input": {"quantityScaled": 40, "quantityScale": 1, "unitPriceMinor": 35000, "discounts": [{"id": "p10", "type": "PERCENT", "percentBps": 1000, "autoApply": True}]}},
    {"id": "P11", "name": "fixed_discount", "input": {"quantityScaled": 40, "quantityScale": 1, "unitPriceMinor": 35000, "discounts": [{"id": "f500", "type": "FIXED", "amountMinor": 50000, "autoApply": True}]}},
    {"id": "P12", "name": "discount_conflict_max_wins", "input": {"quantityScaled": 40, "quantityScale": 1, "unitPriceMinor": 35000, "discounts": [{"id": "p10", "type": "PERCENT", "percentBps": 1000, "autoApply": True}, {"id": "f2000", "type": "FIXED", "amountMinor": 200000, "autoApply": True}]}},
    {"id": "P13", "name": "discount_greater_than_total", "input": {"quantityScaled": 10, "quantityScale": 1, "unitPriceMinor": 35000, "minServiceMinor": 0, "discounts": [{"id": "fbig", "type": "FIXED", "amountMinor": 9000000, "autoApply": True}]}},
    {"id": "P14", "name": "half_tiyn_rounding", "input": {"quantityScaled": 1, "quantityScale": 1, "unitPriceMinor": 1, "complexityBps": 15000, "minServiceMinor": 0}},
    {"id": "P15", "name": "zero_quantity", "input": {"quantityScaled": 0, "quantityScale": 1, "unitPriceMinor": 35000}},
    {"id": "P16", "name": "negative_quantity", "input": {"quantityScaled": -5, "quantityScale": 1, "unitPriceMinor": 35000}},
    {"id": "P17", "name": "negative_price", "input": {"quantityScaled": 10, "quantityScale": 1, "unitPriceMinor": -1}},
    {"id": "P18", "name": "invalid_complexity", "input": {"quantityScaled": 10, "quantityScale": 1, "unitPriceMinor": 35000, "complexityBps": 9000}},
    {"id": "P19", "name": "very_large_amount", "input": {"quantityScaled": 1000000, "quantityScale": 1, "unitPriceMinor": 35000, "minServiceMinor": 0}},
    {"id": "P20", "name": "stale_pricing_version", "input": {"quantityScaled": 40, "quantityScale": 1, "unitPriceMinor": 35000, "pricingVersionActive": False}},
    {"id": "P21", "name": "quote_input_changed", "input": {"quantityScaled": 40, "quantityScale": 1, "unitPriceMinor": 35000, "quoteReuse": "INPUT_MISMATCH"}},
    {"id": "P22", "name": "quote_reuse_already_used", "input": {"quantityScaled": 40, "quantityScale": 1, "unitPriceMinor": 35000, "quoteReuse": "ALREADY_USED"}},
    {"id": "P23", "name": "incompatible_addon", "input": {"quantityScaled": 40, "quantityScale": 1, "unitPriceMinor": 35000, "addons": [{"id": "sofa", "quantity": 1, "unitPriceMinor": 800000, "compatible": False}]}},
    {"id": "P24", "name": "unauthorized_discount", "input": {"quantityScaled": 40, "quantityScale": 1, "unitPriceMinor": 35000, "requestedDiscountIds": ["loyal"], "discounts": [{"id": "loyal", "type": "PERCENT", "percentBps": 1500, "allowed": False}]}},
    {"id": "P25", "name": "individual_quote", "input": {"pricingMode": "INDIVIDUAL_QUOTE", "quantityScaled": 40, "quantityScale": 1, "unitPriceMinor": 0}},
    {"id": "P26", "name": "included_addon_volume", "input": {"quantityScaled": 40, "quantityScale": 1, "unitPriceMinor": 35000, "addons": [{"id": "windows", "quantity": 2, "unitPriceMinor": 70000, "includedQty": 2}]}},
    {"id": "P27", "name": "discount_then_min_order_adjustment", "input": {"quantityScaled": 10, "quantityScale": 1, "unitPriceMinor": 35000, "minServiceMinor": 0, "minOrderMinor": 400000, "discounts": [{"id": "p10", "type": "PERCENT", "percentBps": 1000, "autoApply": True}]}},
    {"id": "P28", "name": "expired_quote", "input": {"quantityScaled": 40, "quantityScale": 1, "unitPriceMinor": 35000, "quoteReuse": "EXPIRED"}},
    {"id": "P29", "name": "stacked_discounts_explicit", "input": {"quantityScaled": 40, "quantityScale": 1, "unitPriceMinor": 35000, "discountStacking": True, "discounts": [{"id": "p10", "type": "PERCENT", "percentBps": 1000, "autoApply": True}, {"id": "f100", "type": "FIXED", "amountMinor": 10000, "autoApply": True}]}},
    {"id": "P30", "name": "min_qty_normalization", "input": {"quantityScaled": 5, "quantityScale": 1, "minQuantityScaled": 20, "unitPriceMinor": 35000, "minServiceMinor": 0}},
    {"id": "P31", "name": "half_up_area_fraction", "input": {"quantityScaled": 101, "quantityScale": 100, "unitPriceMinor": 35000, "minQuantityScaled": 100, "minServiceMinor": 0}},
    {"id": "P32", "name": "complexity_and_min_service", "input": {"quantityScaled": 10, "quantityScale": 1, "unitPriceMinor": 35000, "complexityBps": 15000, "minServiceMinor": 800000}},
]


DURATION_CASES = [
    {"id": "D01", "name": "regular_supporting", "input": {"areaScaled": 4000, "minutesPerSquareMeter": 2, "bathrooms": 1, "minutesPerBathroom": 15, "rooms": 2, "minutesPerRoom": 5, "roomsAdditive": False, "crewSize": 2, "efficiencyBps": 9000, "setupMinutes": 15, "cleanupMinutes": 10, "minimumDurationMinutes": 90, "schedulingBufferMinutes": 15}},
    {"id": "D02", "name": "fractional_area", "input": {"areaScaled": 4050, "minutesPerSquareMeter": 2, "bathrooms": 1, "minutesPerBathroom": 15, "crewSize": 2, "efficiencyBps": 9000, "setupMinutes": 15, "cleanupMinutes": 10, "minimumDurationMinutes": 90, "schedulingBufferMinutes": 15}},
    {"id": "D03", "name": "rooms_not_double_counted", "input": {"areaScaled": 4000, "minutesPerSquareMeter": 2, "rooms": 3, "minutesPerRoom": 8, "roomsAdditive": False, "crewSize": 1, "efficiencyBps": 10000, "setupMinutes": 0, "cleanupMinutes": 0, "minimumDurationMinutes": 0, "schedulingBufferMinutes": 0}},
    {"id": "D04", "name": "rooms_additive_explicit", "input": {"areaScaled": 4000, "minutesPerSquareMeter": 2, "rooms": 3, "minutesPerRoom": 8, "roomsAdditive": True, "crewSize": 1, "efficiencyBps": 10000, "setupMinutes": 0, "cleanupMinutes": 0, "minimumDurationMinutes": 0, "schedulingBufferMinutes": 0}},
    {"id": "D05", "name": "complexity", "input": {"areaScaled": 4000, "minutesPerSquareMeter": 2, "complexityBps": 12500, "crewSize": 2, "efficiencyBps": 9000, "setupMinutes": 15, "cleanupMinutes": 10, "minimumDurationMinutes": 90, "schedulingBufferMinutes": 15}},
    {"id": "D06", "name": "addons", "input": {"areaScaled": 4000, "minutesPerSquareMeter": 2, "addons": [{"quantity": 4, "workMinutes": 10}], "crewSize": 2, "efficiencyBps": 9000, "setupMinutes": 15, "cleanupMinutes": 10, "minimumDurationMinutes": 90, "schedulingBufferMinutes": 15}},
    {"id": "D07", "name": "tz_example_480", "input": {"fixedWorkMinutes": 480, "areaScaled": 0, "minutesPerSquareMeter": 0, "crewSize": 2, "efficiencyBps": 9000, "setupMinutes": 0, "cleanupMinutes": 0, "minimumDurationMinutes": 0, "schedulingBufferMinutes": 30}},
    {"id": "D08", "name": "crew_zero", "input": {"areaScaled": 4000, "minutesPerSquareMeter": 2, "crewSize": 0, "efficiencyBps": 9000}},
    {"id": "D09", "name": "efficiency_not_linear", "input": {"fixedWorkMinutes": 480, "crewSize": 4, "efficiencyBps": 8000, "setupMinutes": 0, "cleanupMinutes": 0, "minimumDurationMinutes": 0, "schedulingBufferMinutes": 0}},
    {"id": "D10", "name": "minimum_duration", "input": {"areaScaled": 1000, "minutesPerSquareMeter": 2, "crewSize": 2, "efficiencyBps": 9000, "setupMinutes": 15, "cleanupMinutes": 10, "minimumDurationMinutes": 90, "schedulingBufferMinutes": 15}},
    {"id": "D11", "name": "travel_separate", "input": {"areaScaled": 4000, "minutesPerSquareMeter": 2, "crewSize": 2, "efficiencyBps": 9000, "setupMinutes": 15, "cleanupMinutes": 10, "minimumDurationMinutes": 90, "schedulingBufferMinutes": 15, "travelMinutes": 25}},
    {"id": "D12", "name": "missing_optional_rooms_default_zero", "input": {"areaScaled": 3000, "minutesPerSquareMeter": 4, "crewSize": 2, "efficiencyBps": 9000, "setupMinutes": 20, "cleanupMinutes": 15, "minimumDurationMinutes": 150, "schedulingBufferMinutes": 20}},
    {"id": "D13", "name": "negative_area", "input": {"areaScaled": -100, "minutesPerSquareMeter": 2, "crewSize": 2, "efficiencyBps": 9000}},
    {"id": "D14", "name": "invalid_complexity", "input": {"areaScaled": 4000, "minutesPerSquareMeter": 2, "complexityBps": 5000, "crewSize": 2, "efficiencyBps": 9000}},
    {"id": "D15", "name": "three_person_post_renovation", "input": {"areaScaled": 6000, "minutesPerSquareMeter": 6, "bathrooms": 2, "minutesPerBathroom": 30, "fixedWorkMinutes": 40, "complexityBps": 12500, "crewSize": 3, "efficiencyBps": 8500, "setupMinutes": 25, "cleanupMinutes": 20, "minimumDurationMinutes": 180, "schedulingBufferMinutes": 30, "travelMinutes": 20}},
    {"id": "D16", "name": "ceil_not_half_up", "input": {"fixedWorkMinutes": 100, "crewSize": 3, "efficiencyBps": 10000, "setupMinutes": 0, "cleanupMinutes": 0, "minimumDurationMinutes": 0, "schedulingBufferMinutes": 0}},
]


def main() -> None:
    pricing = []
    for case in PRICING_CASES:
        result = price_quote(case["input"])
        pricing.append({**case, "expected": result, "status": "NOT TESTED"})
    duration = []
    for case in DURATION_CASES:
        result = duration_estimate(case["input"])
        duration.append({**case, "expected": result, "status": "NOT TESTED"})
    (DOCS / "PRICING_TEST_VECTORS.json").write_text(
        json.dumps(
            {
                "schemaVersion": 1,
                "engineStatus": "NOT TESTED",
                "note": "Golden vectors for Stage 1 implementation. Not executed tests.",
                "money": {"currency": "KZT", "minorUnit": "tiyn", "json": "amountMinor string"},
                "rounding": "ROUND_HALF_UP",
                "vectors": pricing,
            },
            ensure_ascii=False,
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )
    (DOCS / "DURATION_TEST_VECTORS.json").write_text(
        json.dumps(
            {
                "schemaVersion": 1,
                "engineStatus": "NOT TESTED",
                "note": "Golden vectors for Stage 1/9 implementation. Not executed tests.",
                "vectors": duration,
            },
            ensure_ascii=False,
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )
    print(f"pricing_vectors={len(pricing)} duration_vectors={len(duration)}")
    # sanity prints
    print("P01", pricing[0]["expected"]["total"])
    print("P14", pricing[13]["expected"])
    print("D07", duration[6]["expected"])
    print("D16", duration[15]["expected"])


if __name__ == "__main__":
    main()
