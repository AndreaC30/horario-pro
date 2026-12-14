"""Tests for sliding-window rate limiter."""

from app.core.rate_limit import SlidingWindowLimiter


def test_blocks_after_max_failures():
    limiter = SlidingWindowLimiter()
    key = "test-ip"
    for _ in range(10):
        limiter.record(key, window_seconds=900)
    assert limiter.is_blocked(key, max_events=10, window_seconds=900) is True


def test_allows_under_limit():
    limiter = SlidingWindowLimiter()
    key = "test-ip"
    for _ in range(3):
        limiter.record(key, window_seconds=900)
    assert limiter.is_blocked(key, max_events=10, window_seconds=900) is False
