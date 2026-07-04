from typing import Optional, Dict, Any
from pydantic import BaseModel, Field
from datetime import datetime
from uuid import UUID

class UserPreferenceBase(BaseModel):
    theme: str = "dark"
    language: str = "en"
    timezone: str = "UTC"
    date_format: str = "YYYY-MM-DD"
    dashboard_refresh_seconds: int = Field(300, ge=30)
    default_filters: Optional[Dict[str, Any]] = None
    pinned_stores: Optional[list[int]] = None

class UserPreferenceUpdate(UserPreferenceBase):
    pass

class UserPreference(UserPreferenceBase):
    id: UUID
    user_id: UUID
    updated_at: datetime
    model_config = {"from_attributes": True}

class SettingBase(BaseModel):
    value: Dict[str, Any]
    category: str = Field(..., max_length=50)
    description: Optional[str] = None
    is_sensitive: bool = False

class SettingUpdate(SettingBase):
    pass

class Setting(SettingBase):
    key: str
    updated_by: Optional[UUID] = None
    updated_at: datetime
    model_config = {"from_attributes": True}
