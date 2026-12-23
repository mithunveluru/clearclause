"""Refresh-token deny-list, so logout can actually end a session.

Fails CLOSED, unlike the rate limiter: an unverifiable token is refused.
Access tokens are not deny-listed, only kept short; a password change ends both kinds.
"""
from datetime import datetime, timezone

from redis.exceptions import RedisError

from app.core.redis import redis_client

_PREFIX = "revoked_jti:"


class RevocationUnavailable(Exception):
    """Redis is unreachable, so revocation cannot be checked or recorded."""


async def revoke(payload: dict) -> bool:
    """Deny-list this token until its own expiry. False if it was already spent.

    One atomic step: checking first and writing after let simultaneous requests all
    pass the check with the same token.
    """
    jti = payload.get("jti")
    ttl = int(payload["exp"] - datetime.now(timezone.utc).timestamp())
    if jti is None or ttl <= 0:
        return False
    try:
        return bool(await redis_client.set(_PREFIX + jti, "1", ex=ttl, nx=True))
    except RedisError as e:
        raise RevocationUnavailable from e
