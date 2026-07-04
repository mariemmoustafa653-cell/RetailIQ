from typing import List
from app.infrastructure.repositories.ai import ForecastRepository, RecommendationRepository, WhatIfScenarioRepository
from app.domain.models.ai import Forecast, Recommendation, WhatIfScenario

class AIService:
    def __init__(self, 
                 forecast_repo: ForecastRepository, 
                 rec_repo: RecommendationRepository, 
                 whatif_repo: WhatIfScenarioRepository):
        self.forecast_repo = forecast_repo
        self.rec_repo = rec_repo
        self.whatif_repo = whatif_repo

    async def get_forecasts(self, skip: int = 0, limit: int = 100) -> List[Forecast]:
        items = await self.forecast_repo.get_multi(skip=skip, limit=limit)
        return list(items)

    async def get_recommendations(self, skip: int = 0, limit: int = 100) -> List[Recommendation]:
        items = await self.rec_repo.get_multi(skip=skip, limit=limit)
        return list(items)

    async def get_whatif_scenarios(self, skip: int = 0, limit: int = 100) -> List[WhatIfScenario]:
        items = await self.whatif_repo.get_multi(skip=skip, limit=limit)
        return list(items)
