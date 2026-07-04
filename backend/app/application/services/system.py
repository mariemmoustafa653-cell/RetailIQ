from typing import List
from app.infrastructure.repositories.system import SettingRepository, UserPreferenceRepository
from app.domain.models.system import Setting, UserPreference

class SystemService:
    def __init__(self, setting_repo: SettingRepository, pref_repo: UserPreferenceRepository):
        self.setting_repo = setting_repo
        self.pref_repo = pref_repo

    async def get_settings(self, skip: int = 0, limit: int = 100) -> List[Setting]:
        items = await self.setting_repo.get_multi(skip=skip, limit=limit)
        return list(items)
