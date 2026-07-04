from typing import Optional
from pydantic import BaseModel, Field
from datetime import datetime, date

class StoreTypeBase(BaseModel):
    label: str = Field(..., max_length=50)
    description: Optional[str] = None

class StoreType(StoreTypeBase):
    code: str
    model_config = {"from_attributes": True}

class AssortmentBase(BaseModel):
    label: str = Field(..., max_length=50)
    description: Optional[str] = None

class Assortment(AssortmentBase):
    code: str
    model_config = {"from_attributes": True}

class StateBase(BaseModel):
    name: str = Field(..., max_length=100)

class State(StateBase):
    code: str
    model_config = {"from_attributes": True}

class StoreBase(BaseModel):
    store_code: str = Field(..., max_length=20)
    store_type: str = Field(..., max_length=1)
    assortment: str = Field(..., max_length=1)
    competition_distance: Optional[int] = None
    competition_open_since_month: Optional[int] = Field(None, ge=1, le=12)
    competition_open_since_year: Optional[int] = Field(None, ge=1900, le=2100)
    promo2_participating: bool = False
    promo2_since_week: Optional[int] = Field(None, ge=1, le=53)
    promo2_since_year: Optional[int] = None
    promo2_interval: Optional[str] = Field(None, max_length=40)
    state_code: Optional[str] = Field(None, max_length=10)
    city: Optional[str] = Field(None, max_length=100)
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    is_active: bool = True

class StoreCreate(StoreBase):
    id: int

class StoreUpdate(BaseModel):
    store_code: Optional[str] = Field(None, max_length=20)
    competition_distance: Optional[int] = None
    promo2_participating: Optional[bool] = None
    is_active: Optional[bool] = None
    # Add others as needed

class Store(StoreBase):
    id: int
    created_at: datetime
    updated_at: datetime
    model_config = {"from_attributes": True}

class HolidayBase(BaseModel):
    holiday_date: date
    holiday_type: str = Field(..., max_length=1)
    state_code: Optional[str] = Field(None, max_length=10)
    name: Optional[str] = Field(None, max_length=100)
    is_school_holiday: bool = False

class HolidayCreate(HolidayBase):
    pass

class HolidayUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=100)

class Holiday(HolidayBase):
    id: int
    model_config = {"from_attributes": True}
