from typing import Optional, Dict, Any, List
from pydantic import BaseModel, Field
from datetime import datetime, date
from uuid import UUID

class DecisionBase(BaseModel):
    store_id: Optional[int] = None
    recommendation_id: Optional[UUID] = None
    category: str = Field(..., max_length=50)
    title: str = Field(..., max_length=255)
    description: Optional[str] = None
    priority: str = "medium"
    status: str = "open"
    impact_assessment: Optional[Dict[str, Any]] = None
    due_date: Optional[date] = None

class DecisionCreate(DecisionBase):
    pass

class DecisionUpdate(BaseModel):
    title: Optional[str] = Field(None, max_length=255)
    description: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    assigned_to: Optional[UUID] = None
    resolution_notes: Optional[str] = None

class Decision(DecisionBase):
    id: UUID
    created_by: UUID
    assigned_to: Optional[UUID] = None
    resolved_at: Optional[datetime] = None
    resolution_notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    model_config = {"from_attributes": True}

class ReportBase(BaseModel):
    report_type: str = Field(..., max_length=50)
    title: str = Field(..., max_length=255)
    description: Optional[str] = None
    parameters: Optional[Dict[str, Any]] = None
    filters: Optional[Dict[str, Any]] = None
    format: str = "pdf"

class ReportCreate(ReportBase):
    pass

class Report(ReportBase):
    id: UUID
    created_by: UUID
    storage_path: Optional[str] = None
    status: str
    file_size_bytes: Optional[int] = None
    generated_at: Optional[datetime] = None
    expires_at: Optional[datetime] = None
    created_at: datetime
    model_config = {"from_attributes": True}

class NotificationBase(BaseModel):
    channel: str = "in_app"
    category: str = Field(..., max_length=50)
    priority: str = "normal"
    title: str = Field(..., max_length=255)
    message: str
    metadata_payload: Optional[Dict[str, Any]] = Field(None, alias="metadata")

class NotificationCreate(NotificationBase):
    user_id: UUID

class Notification(NotificationBase):
    id: UUID
    user_id: UUID
    is_read: bool
    read_at: Optional[datetime] = None
    created_at: datetime
    model_config = {"from_attributes": True, "populate_by_name": True}
