from fastapi import APIRouter, Depends
from fastapi.security import OAuth2PasswordRequestForm
from app.api.deps import get_auth_service, get_current_user
from app.application.services.auth import AuthService
from app.domain.models.auth import Token, User

router = APIRouter()

@router.post("/login", response_model=Token)
async def login_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(),
    auth_service: AuthService = Depends(get_auth_service)
) -> dict:
    return await auth_service.authenticate(email=form_data.username, password=form_data.password)

@router.post("/logout")
async def logout(
    current_user: User = Depends(get_current_user),
    auth_service: AuthService = Depends(get_auth_service),
    # In reality you'd parse the refresh token to revoke it
) -> dict:
    await auth_service.logout(str(current_user.id), "dummy_token")
    return {"msg": "Logged out successfully"}

@router.get("/me", response_model=User)
async def read_users_me(
    current_user: User = Depends(get_current_user)
) -> User:
    return current_user
