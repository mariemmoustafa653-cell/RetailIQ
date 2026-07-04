from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.deps import get_db_session, get_current_user
from app.infrastructure.repositories.sales import DailySaleRepository, MonthlyAggregateRepository
from app.application.services.sales import SalesService
from app.domain.models.sales import DailySale, MonthlyAggregate
from app.domain.models.auth import User

router = APIRouter()

def get_sales_service(session: AsyncSession = Depends(get_db_session)) -> SalesService:
    return SalesService(DailySaleRepository(session), MonthlyAggregateRepository(session))

@router.get("/daily", response_model=List[DailySale])
async def read_daily_sales(
    skip: int = 0,
    limit: int = 100,
    sales_service: SalesService = Depends(get_sales_service),
    current_user: User = Depends(get_current_user)
) -> List[DailySale]:
    return await sales_service.get_daily_sales(skip=skip, limit=limit)

@router.get("/monthly", response_model=List[MonthlyAggregate])
async def read_monthly_aggregates(
    skip: int = 0,
    limit: int = 100,
    sales_service: SalesService = Depends(get_sales_service),
    current_user: User = Depends(get_current_user)
) -> List[MonthlyAggregate]:
    return await sales_service.get_monthly_aggregates(skip=skip, limit=limit)
