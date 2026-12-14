from datetime import datetime
from decimal import Decimal

from app.utils.calculations import estimated_pay

S, E = datetime(2026, 1, 1, 8), datetime(2026, 1, 1, 16)


def test_extra_is_added_to_hourly_pay():
    assert estimated_pay(S, E, 0, Decimal("10"), Decimal("5")) == Decimal("85.00")


def test_hourly_only_and_extra_only_and_none():
    assert estimated_pay(S, E, 0, Decimal("10"), Decimal("0")) == Decimal("80.00")
    assert estimated_pay(S, E, 0, None, Decimal("5")) == Decimal("5.00")
    assert estimated_pay(S, E, 0, None, Decimal("0")) is None
