"""In-memory sliding-window rate limits (single backend process)."""

from __future__ import annotations

import time
from collections import defaultdict
from threading import Lock

from fastapi import HTTPException, Request, status

RATE_LIMIT_MESSAGE = "Demasiados intentos. Espera unos minutos e inténtalo de nuevo."


def get_client_ip(request: Request) -> str:
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0].strip()
    real_ip = request.headers.get("X-Real-IP")
    if real_ip:
        return real_ip.strip()
    if request.client and request.client.host:
        return request.client.host
    return "unknown"


class SlidingWindowLimiter:
    def __init__(self) -> None:
        self._events: dict[str, list[float]] = defaultdict(list)
        self._lock = Lock()

    def _prune(self, key: str, window_seconds: int, now: float) -> list[float]:
        cutoff = now - window_seconds
        events = [t for t in self._events[key] if t > cutoff]
        self._events[key] = events
        return events

    def is_blocked(self, key: str, max_events: int, window_seconds: int) -> bool:
        now = time.monotonic()
        with self._lock:
            return len(self._prune(key, window_seconds, now)) >= max_events

    def record(self, key: str, window_seconds: int) -> None:
        now = time.monotonic()
        with self._lock:
            events = self._prune(key, window_seconds, now)
            events.append(now)
            self._events[key] = events

    def retry_after_seconds(self, key: str, max_events: int, window_seconds: int) -> int:
        now = time.monotonic()
        with self._lock:
            events = self._prune(key, window_seconds, now)
            if len(events) < max_events:
                return 0
            oldest = events[0]
            return max(1, int(window_seconds - (now - oldest)) + 1)


login_failures = SlidingWindowLimiter()
forgot_password_requests = SlidingWindowLimiter()


def raise_rate_limit(retry_after: int) -> None:
    raise HTTPException(
        status_code=status.HTTP_429_TOO_MANY_REQUESTS,
        detail=RATE_LIMIT_MESSAGE,
        headers={"Retry-After": str(retry_after)},
    )


def check_login_rate_limit(client_ip: str, max_failures: int, window_seconds: int) -> None:
    if login_failures.is_blocked(client_ip, max_failures, window_seconds):
        retry_after = login_failures.retry_after_seconds(client_ip, max_failures, window_seconds)
        raise_rate_limit(retry_after)


def record_login_failure(client_ip: str, window_seconds: int) -> None:
    login_failures.record(client_ip, window_seconds)


def check_forgot_password_rate_limit(client_ip: str, max_requests: int, window_seconds: int) -> None:
    if forgot_password_requests.is_blocked(client_ip, max_requests, window_seconds):
        retry_after = forgot_password_requests.retry_after_seconds(
            client_ip, max_requests, window_seconds
        )
        raise_rate_limit(retry_after)


def record_forgot_password_request(client_ip: str, window_seconds: int) -> None:
    forgot_password_requests.record(client_ip, window_seconds)
