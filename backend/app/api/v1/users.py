from typing import List
from uuid import UUID
from fastapi import APIRouter, Depends
from app.api.deps import get_user_service, get_current_user
from app.application.services.users import UserService
from app.domain.models.auth import User, UserUpdate

router = APIRouter()

@router.get("/", response_model=List[User])
async def read_users(
    skip: int = 0,
    limit: int = 100,
    user_service: UserService = Depends(get_user_service),
    current_user: User = Depends(get_current_user)
) -> List[User]:
    return await user_service.get_users(skip=skip, limit=limit)

@router.get("/{user_id}", response_model=User)
async def read_user(
    user_id: UUID,
    user_service: UserService = Depends(get_user_service),
    current_user: User = Depends(get_current_user)
) -> User:
    return await user_service.get_user(user_id)
