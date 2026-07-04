from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.deps import get_db_session, get_current_user
from app.infrastructure.repositories.ops import DecisionRepository, NotificationRepository, ReportRepository
from app.application.services.ops import OpsService
from app.domain.models.ops import Decision, Notification, Report
from app.domain.models.auth import User

router = APIRouter()

def get_ops_service(session: AsyncSession = Depends(get_db_session)) -> OpsService:
    return OpsService(
        DecisionRepository(session),
        NotificationRepository(session),
        ReportRepository(session)
    )

@router.get("/decisions", response_model=List[Decision])
async def read_decisions(
    skip: int = 0,
    limit: int = 100,
    ops_service: OpsService = Depends(get_ops_service),
    current_user: User = Depends(get_current_user)
) -> List[Decision]:
    return await ops_service.get_decisions(skip=skip, limit=limit)

@router.get("/notifications", response_model=List[Notification])
async def read_notifications(
    skip: int = 0,
    limit: int = 100,
    ops_service: OpsService = Depends(get_ops_service),
    current_user: User = Depends(get_current_user)
) -> List[Notification]:
    return await ops_service.get_notifications(skip=skip, limit=limit)

@router.get("/reports", response_model=List[Report])
async def read_reports(
    skip: int = 0,
    limit: int = 100,
    ops_service: OpsService = Depends(get_ops_service),
    current_user: User = Depends(get_current_user)
) -> List[Report]:
    return await ops_service.get_reports(skip=skip, limit=limit)
