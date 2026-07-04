from typing import Annotated
from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID

from app.infrastructure.database.session import get_db_session
from app.core.security import decode_token
from app.core.exceptions import AuthenticationException
from app.infrastructure.repositories.auth import UserRepository, RefreshTokenRepository
from app.application.services.auth import AuthService
from app.application.services.users import UserService
from app.domain.models.auth import User

oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"/api/v1/auth/login")

# --- Repositories ---
def get_user_repository(session: AsyncSession = Depends(get_db_session)) -> UserRepository:
    return UserRepository(session)

def get_token_repository(session: AsyncSession = Depends(get_db_session)) -> RefreshTokenRepository:
    return RefreshTokenRepository(session)

# --- Services ---
def get_auth_service(
    user_repo: UserRepository = Depends(get_user_repository),
    token_repo: RefreshTokenRepository = Depends(get_token_repository)
) -> AuthService:
    return AuthService(user_repo, token_repo)

def get_user_service(user_repo: UserRepository = Depends(get_user_repository)) -> UserService:
    return UserService(user_repo)

# --- Current User ---
async def get_current_user(
    token: Annotated[str, Depends(oauth2_scheme)],
    user_service: UserService = Depends(get_user_service)
) -> User:
    try:
        payload = decode_token(token)
        user_id: str = payload.get("sub")
        if user_id is None:
            raise AuthenticationException("Invalid token payload")
    except Exception:
        raise AuthenticationException("Could not validate credentials")
    
    user = await user_service.get_user(UUID(user_id))
    if not user:
        raise AuthenticationException("User not found")
    if not user.is_active:
        raise AuthenticationException("Inactive user")
    return user
