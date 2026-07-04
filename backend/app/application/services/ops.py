from typing import List
from app.infrastructure.repositories.ops import DecisionRepository, NotificationRepository, ReportRepository
from app.domain.models.ops import Decision, Notification, Report

class OpsService:
    def __init__(self, 
                 decision_repo: DecisionRepository, 
                 notification_repo: NotificationRepository, 
                 report_repo: ReportRepository):
        self.decision_repo = decision_repo
        self.notification_repo = notification_repo
        self.report_repo = report_repo

    async def get_decisions(self, skip: int = 0, limit: int = 100) -> List[Decision]:
        items = await self.decision_repo.get_multi(skip=skip, limit=limit)
        return list(items)

    async def get_notifications(self, skip: int = 0, limit: int = 100) -> List[Notification]:
        items = await self.notification_repo.get_multi(skip=skip, limit=limit)
        return list(items)

    async def get_reports(self, skip: int = 0, limit: int = 100) -> List[Report]:
        items = await self.report_repo.get_multi(skip=skip, limit=limit)
        return list(items)
