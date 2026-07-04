from sqlalchemy import BigInteger, Column, Date, DateTime, ForeignKey, Integer, String, Numeric, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import uuid
from app.infrastructure.database.base import Base

class ForecastModel(Base):
    __tablename__ = "forecast_models"
    __table_args__ = {"schema": "ai"}

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(100), unique=True, nullable=False)
    model_type = Column(String(50), nullable=False)
    version = Column(String(20), nullable=False)
    hyperparameters = Column(JSONB)
    performance_metrics = Column(JSONB)
    status = Column(String(20), default="draft", nullable=False)
    trained_by = Column(UUID(as_uuid=True), ForeignKey("auth.users.id", ondelete="SET NULL"))
    trained_at = Column(DateTime(timezone=True))
    deployed_at = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

class Forecast(Base):
    __tablename__ = "forecasts"
    __table_args__ = {"schema": "ai"}

    id = Column(BigInteger, primary_key=True, autoincrement=True)
    model_id = Column(UUID(as_uuid=True), ForeignKey("ai.forecast_models.id"), nullable=False)
    store_id = Column(Integer, ForeignKey("store.stores.id"), nullable=False)
    forecast_date = Column(Date, nullable=False)
    predicted_sales = Column(Numeric(12, 2), nullable=False)
    lower_bound = Column(Numeric(12, 2))
    upper_bound = Column(Numeric(12, 2))
    confidence = Column(Numeric(5, 4))
    generated_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

class Recommendation(Base):
    __tablename__ = "recommendations"
    __table_args__ = {"schema": "ai"}

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    store_id = Column(Integer, ForeignKey("store.stores.id"))
    generated_by_model = Column(UUID(as_uuid=True), ForeignKey("ai.forecast_models.id", ondelete="SET NULL"))
    category = Column(String(50), nullable=False)
    priority = Column(String(20), default="medium", nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    action_items = Column(JSONB)
    supporting_data = Column(JSONB)
    status = Column(String(20), default="pending", nullable=False)
    reviewed_by = Column(UUID(as_uuid=True), ForeignKey("auth.users.id", ondelete="SET NULL"))
    reviewed_at = Column(DateTime(timezone=True))
    expires_at = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

class WhatIfScenario(Base):
    __tablename__ = "whatif_scenarios"
    __table_args__ = {"schema": "ai"}

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    created_by = Column(UUID(as_uuid=True), ForeignKey("auth.users.id"), nullable=False)
    name = Column(String(200), nullable=False)
    description = Column(Text)
    base_parameters = Column(JSONB, nullable=False)
    modified_parameters = Column(JSONB, nullable=False)
    status = Column(String(20), default="draft", nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

class WhatIfResult(Base):
    __tablename__ = "whatif_results"
    __table_args__ = {"schema": "ai"}

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    scenario_id = Column(UUID(as_uuid=True), ForeignKey("ai.whatif_scenarios.id", ondelete="CASCADE"), nullable=False)
    store_id = Column(Integer, ForeignKey("store.stores.id"), nullable=False)
    result_date = Column(Date, nullable=False)
    baseline_sales = Column(Numeric(12, 2), nullable=False)
    projected_sales = Column(Numeric(12, 2), nullable=False)
    delta_pct = Column(Numeric(8, 4), nullable=False)
    detailed_breakdown = Column(JSONB)
    computed_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
