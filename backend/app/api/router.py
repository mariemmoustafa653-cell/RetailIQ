from fastapi import APIRouter
from app.api.v1 import health, auth, users, stores, sales, ai, ops, system

api_router = APIRouter()

# Register feature routers here
api_router.include_router(health.router, prefix="/health", tags=["health"])
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(stores.router, prefix="/stores", tags=["stores"])
api_router.include_router(sales.router, prefix="/sales", tags=["sales"])
api_router.include_router(ai.router, prefix="/ai", tags=["ai"])
api_router.include_router(ops.router, prefix="/ops", tags=["ops"])
api_router.include_router(system.router, prefix="/system", tags=["system"])
