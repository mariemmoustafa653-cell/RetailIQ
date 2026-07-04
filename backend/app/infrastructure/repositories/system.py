from sqlalchemy.ext.asyncio import AsyncSession
from app.infrastructure.repositories.base import BaseRepository
from app.infrastructure.database.models.system import AuditLog, UserPreference, Setting
from app.domain.models.system import UserPreferenceUpdate, SettingUpdate

class AuditLogRepository(BaseRepository[AuditLog, dict, dict]):
    def __init__(self, session: AsyncSession):
        super().__init__(AuditLog, session)

class UserPreferenceRepository(BaseRepository[UserPreference, dict, UserPreferenceUpdate]):
    def __init__(self, session: AsyncSession):
        super().__init__(UserPreference, session)

class SettingRepository(BaseRepository[Setting, dict, SettingUpdate]):
    def __init__(self, session: AsyncSession):
        super().__init__(Setting, session)
