from datetime import datetime
from decimal import Decimal, ROUND_HALF_UP

MONEY_QUANT = Decimal("0.01")


def worked_minutes(start_time: datetime, end_time: datetime, break_minutes: int) -> int:
    total = int((end_time - start_time).total_seconds() // 60)
    return max(0, total - break_minutes)


def worked_hours(start_time: datetime, end_time: datetime, break_minutes: int) -> Decimal:
    minutes = worked_minutes(start_time, end_time, break_minutes)
    hours = Decimal(minutes) / Decimal(60)
    return hours.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def estimated_pay(
    start_time: datetime,
    end_time: datetime,
    break_minutes: int,
    hourly_rate: Decimal | None,
    driving_extra: Decimal,
) -> Decimal | None:
    base = Decimal("0")
    if hourly_rate is not None:
        base = worked_hours(start_time, end_time, break_minutes) * hourly_rate
    elif driving_extra <= 0:
        return None
    return (base + driving_extra).quantize(MONEY_QUANT, rounding=ROUND_HALF_UP)
