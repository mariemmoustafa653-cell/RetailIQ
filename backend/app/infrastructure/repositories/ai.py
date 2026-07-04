from sqlalchemy.ext.asyncio import AsyncSession
from app.infrastructure.repositories.base import BaseRepository
from app.infrastructure.database.models.ai import ForecastModel, Forecast, Recommendation, WhatIfScenario, WhatIfResult
from app.domain.models.ai import ForecastModelCreate, ForecastModelUpdate, ForecastCreate, RecommendationCreate, RecommendationUpdate, WhatIfScenarioCreate, WhatIfScenarioUpdate

class ForecastModelRepository(BaseRepository[ForecastModel, ForecastModelCreate, ForecastModelUpdate]):
    def __init__(self, session: AsyncSession):
        super().__init__(ForecastModel, session)

class ForecastRepository(BaseRepository[Forecast, ForecastCreate, dict]):
    def __init__(self, session: AsyncSession):
        super().__init__(Forecast, session)

class RecommendationRepository(BaseRepository[Recommendation, RecommendationCreate, RecommendationUpdate]):
    def __init__(self, session: AsyncSession):
        super().__init__(Recommendation, session)

class WhatIfScenarioRepository(BaseRepository[WhatIfScenario, WhatIfScenarioCreate, WhatIfScenarioUpdate]):
    def __init__(self, session: AsyncSession):
        super().__init__(WhatIfScenario, session)

class WhatIfResultRepository(BaseRepository[WhatIfResult, dict, dict]):
    def __init__(self, session: AsyncSession):
        super().__init__(WhatIfResult, session)
