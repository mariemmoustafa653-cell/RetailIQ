from typing import List, Optional
from uuid import UUID
from app.core.exceptions import ResourceNotFoundException
from app.infrastructure.repositories.auth import UserRepository
from app.domain.models.auth import User, UserCreate, UserUpdate

class UserService:
    def __init__(self, user_repo: UserRepository):
        self.user_repo = user_repo

    async def get_user(self, user_id: UUID) -> User:
        user = await self.user_repo.get(user_id)
        if not user:
            raise ResourceNotFoundException("User", user_id)
        return user

    async def get_users(self, skip: int = 0, limit: int = 100) -> List[User]:
        users = await self.user_repo.get_multi(skip=skip, limit=limit)
        return list(users)

    async def update_user(self, user_id: UUID, user_in: UserUpdate) -> User:
        user = await self.get_user(user_id)
        updated = await self.user_repo.update(db_obj=user, obj_in=user_in)
        return updated
