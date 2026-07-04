from fastapi import APIRouter
from typing import Dict

router = APIRouter()

@router.get("/", response_model=Dict[str, str])
async def health_check() -> Dict[str, str]:
    return {"status": "ok", "service": "retailiq-api"}

@router.get("/ready", response_model=Dict[str, str])
async def readiness_check() -> Dict[str, str]:
    # In the future, this should check DB and Redis connectivity
    return {"status": "ready"}
