from typing import Optional, Dict, Any, List
from pydantic import BaseModel, Field
from datetime import datetime, date
from uuid import UUID

class ForecastModelBase(BaseModel):
    name: str = Field(..., max_length=100)
    model_type: str = Field(..., max_length=50)
    version: str = Field(..., max_length=20)
    hyperparameters: Optional[Dict[str, Any]] = None
    performance_metrics: Optional[Dict[str, Any]] = None
    status: str = "draft"
    trained_by: Optional[UUID] = None

class ForecastModelCreate(ForecastModelBase):
    pass

class ForecastModelUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=100)
    status: Optional[str] = None
    hyperparameters: Optional[Dict[str, Any]] = None
    performance_metrics: Optional[Dict[str, Any]] = None

class ForecastModel(ForecastModelBase):
    id: UUID
    trained_at: Optional[datetime] = None
    deployed_at: Optional[datetime] = None
    created_at: datetime
    model_config = {"from_attributes": True}

class ForecastBase(BaseModel):
    model_id: UUID
    store_id: int
    forecast_date: date
    predicted_sales: float
    lower_bound: Optional[float] = None
    upper_bound: Optional[float] = None
    confidence: Optional[float] = Field(None, ge=0.0, le=1.0)

class ForecastCreate(ForecastBase):
    pass

class Forecast(ForecastBase):
    id: int
    generated_at: datetime
    model_config = {"from_attributes": True}

class RecommendationBase(BaseModel):
    store_id: Optional[int] = None
    generated_by_model: Optional[UUID] = None
    category: str = Field(..., max_length=50)
    priority: str = "medium"
    title: str = Field(..., max_length=255)
    description: str
    action_items: Optional[List[Dict[str, Any]]] = None
    supporting_data: Optional[Dict[str, Any]] = None
    status: str = "pending"

class RecommendationCreate(RecommendationBase):
    pass

class RecommendationUpdate(BaseModel):
    status: Optional[str] = None
    reviewed_by: Optional[UUID] = None

class Recommendation(RecommendationBase):
    id: UUID
    reviewed_by: Optional[UUID] = None
    reviewed_at: Optional[datetime] = None
    expires_at: Optional[datetime] = None
    created_at: datetime
    model_config = {"from_attributes": True}

class WhatIfScenarioBase(BaseModel):
    name: str = Field(..., max_length=200)
    description: Optional[str] = None
    base_parameters: Dict[str, Any]
    modified_parameters: Dict[str, Any]
    status: str = "draft"

class WhatIfScenarioCreate(WhatIfScenarioBase):
    pass

class WhatIfScenarioUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=200)
    description: Optional[str] = None
    modified_parameters: Optional[Dict[str, Any]] = None
    status: Optional[str] = None

class WhatIfScenario(WhatIfScenarioBase):
    id: UUID
    created_by: UUID
    created_at: datetime
    updated_at: datetime
    model_config = {"from_attributes": True}
