from sqlalchemy.ext.asyncio import AsyncSession
from app.infrastructure.repositories.base import BaseRepository
from app.infrastructure.database.models.store import Store, StoreType, Assortment, State, Holiday
from app.domain.models.store import StoreCreate, StoreUpdate

class StoreRepository(BaseRepository[Store, StoreCreate, StoreUpdate]):
    def __init__(self, session: AsyncSession):
        super().__init__(Store, session)

class StoreTypeRepository(BaseRepository[StoreType, dict, dict]):
    def __init__(self, session: AsyncSession):
        super().__init__(StoreType, session)

class AssortmentRepository(BaseRepository[Assortment, dict, dict]):
    def __init__(self, session: AsyncSession):
        super().__init__(Assortment, session)

class StateRepository(BaseRepository[State, dict, dict]):
    def __init__(self, session: AsyncSession):
        super().__init__(State, session)

class HolidayRepository(BaseRepository[Holiday, dict, dict]):
    def __init__(self, session: AsyncSession):
        super().__init__(Holiday, session)
