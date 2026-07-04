from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.deps import get_db_session, get_current_user
from app.infrastructure.repositories.store import StoreRepository
from app.application.services.store import StoreService
from app.domain.models.store import Store
from app.domain.models.auth import User

router = APIRouter()

def get_store_service(session: AsyncSession = Depends(get_db_session)) -> StoreService:
    return StoreService(StoreRepository(session))

@router.get("/", response_model=List[Store])
async def read_stores(
    skip: int = 0,
    limit: int = 100,
    store_service: StoreService = Depends(get_store_service),
    current_user: User = Depends(get_current_user)
) -> List[Store]:
    return await store_service.get_stores(skip=skip, limit=limit)

@router.get("/{store_id}", response_model=Store)
async def read_store(
    store_id: int,
    store_service: StoreService = Depends(get_store_service),
    current_user: User = Depends(get_current_user)
) -> Store:
    return await store_service.get_store(store_id)
