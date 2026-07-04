from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.infrastructure.repositories.base import BaseRepository
from app.infrastructure.database.models.auth import User, Role, Permission, RefreshToken
from app.domain.models.auth import UserCreate, UserUpdate

class UserRepository(BaseRepository[User, UserCreate, UserUpdate]):
    def __init__(self, session: AsyncSession):
        super().__init__(User, session)

    async def get_by_email(self, email: str) -> User | None:
        result = await self.session.execute(select(User).filter(User.email == email))
        return result.scalars().first()

class RoleRepository(BaseRepository[Role, dict, dict]):
    def __init__(self, session: AsyncSession):
        super().__init__(Role, session)

class PermissionRepository(BaseRepository[Permission, dict, dict]):
    def __init__(self, session: AsyncSession):
        super().__init__(Permission, session)

class RefreshTokenRepository(BaseRepository[RefreshToken, dict, dict]):
    def __init__(self, session: AsyncSession):
        super().__init__(RefreshToken, session)

    async def get_by_token(self, token_hash: str) -> RefreshToken | None:
        result = await self.session.execute(select(RefreshToken).filter(RefreshToken.token_hash == token_hash))
        return result.scalars().first()
