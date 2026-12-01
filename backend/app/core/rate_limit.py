import math
import time
from dataclasses import dataclass

from starlette.responses import JSONResponse
from starlette.types import ASGIApp, Receive, Scope, Send


@dataclass
class _Bucket:
    tokens: float
    last_refill: float


class TokenBucketLimiter:
    """In-memory per-client token-bucket rate limiter (SEC-1.5)."""

    def __init__(self, capacity: float = 120.0, refill_rate: float = 2.0) -> None:
        self.capacity = capacity
        self.refill_rate = refill_rate
        self._buckets: dict[str, _Bucket] = {}

    def allow(self, key: str, now: float | None = None) -> tuple[bool, int, int]:
        """Consume 1 token for key. Returns (allowed, remaining_tokens, retry_after_seconds)."""
        current = time.monotonic() if now is None else now
        bucket = self._buckets.get(key)
        if bucket is None:
            bucket = _Bucket(tokens=self.capacity, last_refill=current)
            self._buckets[key] = bucket
        else:
            elapsed = max(0.0, current - bucket.last_refill)
            bucket.tokens = min(self.capacity, bucket.tokens + elapsed * self.refill_rate)
            bucket.last_refill = current

        if bucket.tokens >= 1.0:
            bucket.tokens -= 1.0
            return True, int(bucket.tokens), 0

        needed = 1.0 - bucket.tokens
        retry_after = max(1, math.ceil(needed / self.refill_rate)) if self.refill_rate > 0 else 60
        return False, 0, retry_after

    def reset(self) -> None:
        self._buckets.clear()


class TokenBucketRateLimitMiddleware:
    """ASGI middleware applying token-bucket rate limiting to public API routes."""

    def __init__(
        self,
        app: ASGIApp,
        limiter: TokenBucketLimiter,
        path_prefix: str = "/api/v1/",
    ) -> None:
        self.app = app
        self.limiter = limiter
        self.path_prefix = path_prefix

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        path: str = scope.get("path", "")
        if not path.startswith(self.path_prefix):
            await self.app(scope, receive, send)
            return

        client_key = self._extract_client_ip(scope)
        allowed, remaining, retry_after = self.limiter.allow(client_key)
        if not allowed:
            response = JSONResponse(
                status_code=429,
                content={"detail": "Rate limit exceeded. Please try again shortly."},
                headers={
                    "Retry-After": str(retry_after),
                    "X-RateLimit-Remaining": "0",
                },
            )
            await response(scope, receive, send)
            return

        async def send_with_headers(message: dict[str, object]) -> None:
            if message["type"] == "http.response.start":
                raw_headers = list(message.get("headers", []))  # type: ignore[call-overload]
                raw_headers.append((b"x-ratelimit-remaining", str(remaining).encode("ascii")))
                message["headers"] = raw_headers
            await send(message)

        await self.app(scope, receive, send_with_headers)  # type: ignore[arg-type]

    @staticmethod
    def _extract_client_ip(scope: Scope) -> str:
        for header_name, header_value in scope.get("headers", []):
            if header_name.lower() == b"x-forwarded-for":
                first_ip = header_value.decode("latin-1").split(",")[0].strip()
                if first_ip:
                    return first_ip
        client = scope.get("client")
        if client and client[0]:
            return str(client[0])
        return "unknown"
