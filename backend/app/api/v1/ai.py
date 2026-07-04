from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.deps import get_db_session, get_current_user
from app.infrastructure.repositories.ai import ForecastRepository, RecommendationRepository, WhatIfScenarioRepository
from app.application.services.ai import AIService
from app.domain.models.ai import Forecast, Recommendation, WhatIfScenario
from app.domain.models.auth import User

router = APIRouter()

def get_ai_service(session: AsyncSession = Depends(get_db_session)) -> AIService:
    return AIService(
        ForecastRepository(session), 
        RecommendationRepository(session),
        WhatIfScenarioRepository(session)
    )

@router.get("/forecasts", response_model=List[Forecast])
async def read_forecasts(
    skip: int = 0,
    limit: int = 100,
    ai_service: AIService = Depends(get_ai_service),
    current_user: User = Depends(get_current_user)
) -> List[Forecast]:
    return await ai_service.get_forecasts(skip=skip, limit=limit)

@router.get("/recommendations", response_model=List[Recommendation])
async def read_recommendations(
    skip: int = 0,
    limit: int = 100,
    ai_service: AIService = Depends(get_ai_service),
    current_user: User = Depends(get_current_user)
) -> List[Recommendation]:
    return await ai_service.get_recommendations(skip=skip, limit=limit)
