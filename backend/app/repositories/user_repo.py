from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User


class UserRepository:
    """Data access for users. No business logic here."""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_by_email(self, email: str) -> User | None:
        """Ignores case. An exact match wins, so older accounts that differ only by case
        each stay reachable."""
        # Unindexed scan: add an index on lower(email) if users reach six figures
        result = await self.db.execute(
            select(User)
            .where(func.lower(User.email) == email.lower())
            .order_by((User.email == email).desc(), User.id)
            .limit(1)
        )
        return result.scalar_one_or_none()

    async def get_by_id(self, user_id: int) -> User | None:
        return await self.db.get(User, user_id)

    async def create(self, email: str, password_hash: str, role: str = "user") -> User:
        user = User(email=email.lower(), password_hash=password_hash, role=role)
        self.db.add(user)
        await self.db.commit()
        await self.db.refresh(user)
        return user

    async def set_password(self, user: User, password_hash: str) -> None:
        user.password_hash = password_hash
        await self.db.commit()

    async def delete(self, user: User) -> None:
        await self.db.delete(user)
        await self.db.commit()
