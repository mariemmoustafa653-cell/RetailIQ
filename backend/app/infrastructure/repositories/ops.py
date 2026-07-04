from sqlalchemy.ext.asyncio import AsyncSession
from app.infrastructure.repositories.base import BaseRepository
from app.infrastructure.database.models.ops import Decision, Report, Notification
from app.domain.models.ops import DecisionCreate, DecisionUpdate, ReportCreate, NotificationCreate

class DecisionRepository(BaseRepository[Decision, DecisionCreate, DecisionUpdate]):
    def __init__(self, session: AsyncSession):
        super().__init__(Decision, session)

class ReportRepository(BaseRepository[Report, ReportCreate, dict]):
    def __init__(self, session: AsyncSession):
        super().__init__(Report, session)

class NotificationRepository(BaseRepository[Notification, NotificationCreate, dict]):
    def __init__(self, session: AsyncSession):
        super().__init__(Notification, session)
