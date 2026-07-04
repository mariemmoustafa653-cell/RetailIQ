from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.deps import get_db_session, get_current_user
from app.infrastructure.repositories.system import SettingRepository, UserPreferenceRepository
from app.application.services.system import SystemService
from app.domain.models.system import Setting, UserPreference
from app.domain.models.auth import User

router = APIRouter()

def get_system_service(session: AsyncSession = Depends(get_db_session)) -> SystemService:
    return SystemService(SettingRepository(session), UserPreferenceRepository(session))

@router.get("/settings", response_model=List[Setting])
async def read_settings(
    skip: int = 0,
    limit: int = 100,
    system_service: SystemService = Depends(get_system_service),
    current_user: User = Depends(get_current_user)
) -> List[Setting]:
    return await system_service.get_settings(skip=skip, limit=limit)
