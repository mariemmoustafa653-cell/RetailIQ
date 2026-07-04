from typing import Optional
from pydantic import BaseModel, Field
from datetime import datetime, date

class DailySaleBase(BaseModel):
    store_id: int
    sale_date: date
    sales_amount: int = Field(..., ge=0)
    customers: int = Field(..., ge=0)
    is_open: bool
    is_promo: bool = False
    state_holiday: str = Field(..., max_length=1)
    is_school_holiday: bool = False

class DailySaleCreate(DailySaleBase):
    pass

class DailySaleUpdate(BaseModel):
    sales_amount: Optional[int] = Field(None, ge=0)
    customers: Optional[int] = Field(None, ge=0)

class DailySale(DailySaleBase):
    id: int
    loaded_at: datetime
    model_config = {"from_attributes": True}

class MonthlyAggregateBase(BaseModel):
    store_id: int
    year: int = Field(..., ge=1900, le=2100)
    month: int = Field(..., ge=1, le=12)
    total_sales: int
    total_customers: int
    open_days: int
    promo_days: int
    avg_daily_sales: float
    avg_daily_customers: float

class MonthlyAggregateCreate(MonthlyAggregateBase):
    pass

class MonthlyAggregate(MonthlyAggregateBase):
    id: int
    computed_at: datetime
    model_config = {"from_attributes": True}

class YearlyAggregateBase(BaseModel):
    store_id: int
    year: int = Field(..., ge=1900, le=2100)
    total_sales: int
    total_customers: int
    open_days: int
    avg_daily_sales: float

class YearlyAggregateCreate(YearlyAggregateBase):
    pass

class YearlyAggregate(YearlyAggregateBase):
    id: int
    computed_at: datetime
    model_config = {"from_attributes": True}
