from typing import List
from app.core.exceptions import ResourceNotFoundException
from app.infrastructure.repositories.store import StoreRepository
from app.domain.models.store import Store

class StoreService:
    def __init__(self, store_repo: StoreRepository):
        self.store_repo = store_repo

    async def get_store(self, store_id: int) -> Store:
        store = await self.store_repo.get(store_id)
        if not store:
            raise ResourceNotFoundException("Store", store_id)
        return store

    async def get_stores(self, skip: int = 0, limit: int = 100) -> List[Store]:
        stores = await self.store_repo.get_multi(skip=skip, limit=limit)
        return list(stores)
