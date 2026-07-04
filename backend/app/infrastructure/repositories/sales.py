from sqlalchemy.ext.asyncio import AsyncSession
from app.infrastructure.repositories.base import BaseRepository
from app.infrastructure.database.models.sales import DailySale, MonthlyAggregate, YearlyAggregate
from app.domain.models.sales import DailySaleCreate, DailySaleUpdate

class DailySaleRepository(BaseRepository[DailySale, DailySaleCreate, DailySaleUpdate]):
    def __init__(self, session: AsyncSession):
        super().__init__(DailySale, session)

class MonthlyAggregateRepository(BaseRepository[MonthlyAggregate, dict, dict]):
    def __init__(self, session: AsyncSession):
        super().__init__(MonthlyAggregate, session)

class YearlyAggregateRepository(BaseRepository[YearlyAggregate, dict, dict]):
    def __init__(self, session: AsyncSession):
        super().__init__(YearlyAggregate, session)
