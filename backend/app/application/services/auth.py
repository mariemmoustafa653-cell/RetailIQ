from datetime import timedelta
from app.core.exceptions import AuthenticationException
from app.core.security import verify_password, create_access_token, create_refresh_token
from app.infrastructure.repositories.auth import UserRepository, RefreshTokenRepository

class AuthService:
    def __init__(self, user_repo: UserRepository, token_repo: RefreshTokenRepository):
        self.user_repo = user_repo
        self.token_repo = token_repo

    async def authenticate(self, email: str, password: str) -> dict:
        user = await self.user_repo.get_by_email(email)
        if not user or not verify_password(password, user.password_hash):
            raise AuthenticationException("Incorrect email or password")
        if not user.is_active:
            raise AuthenticationException("Inactive user")

        access_token = create_access_token(subject=user.id)
        refresh_token = create_refresh_token(subject=user.id)

        # In a real app, we would store the refresh token hash here
        # await self.token_repo.create(...)

        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "bearer",
            "user": user
        }

    async def logout(self, user_id: str, token: str):
        # In a real app, invalidate the token in the DB/Redis
        pass
