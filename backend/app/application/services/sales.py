from typing import List
from app.infrastructure.repositories.sales import DailySaleRepository, MonthlyAggregateRepository
from app.domain.models.sales import DailySale, MonthlyAggregate

class SalesService:
    def __init__(self, daily_repo: DailySaleRepository, monthly_repo: MonthlyAggregateRepository):
        self.daily_repo = daily_repo
        self.monthly_repo = monthly_repo

    async def get_daily_sales(self, skip: int = 0, limit: int = 100) -> List[DailySale]:
        sales = await self.daily_repo.get_multi(skip=skip, limit=limit)
        return list(sales)

    async def get_monthly_aggregates(self, skip: int = 0, limit: int = 100) -> List[MonthlyAggregate]:
        aggs = await self.monthly_repo.get_multi(skip=skip, limit=limit)
        return list(aggs)
