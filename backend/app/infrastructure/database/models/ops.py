from sqlalchemy import BigInteger, Boolean, Column, Date, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.sql import func
import uuid
from app.infrastructure.database.base import Base

class Decision(Base):
    __tablename__ = "decisions"
    __table_args__ = {"schema": "ops"}

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    created_by = Column(UUID(as_uuid=True), ForeignKey("auth.users.id"), nullable=False)
    store_id = Column(Integer, ForeignKey("store.stores.id"))
    recommendation_id = Column(UUID(as_uuid=True), ForeignKey("ai.recommendations.id", ondelete="SET NULL"))
    category = Column(String(50), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text)
    priority = Column(String(20), default="medium", nullable=False)
    status = Column(String(20), default="open", nullable=False)
    impact_assessment = Column(JSONB)
    due_date = Column(Date)
    assigned_to = Column(UUID(as_uuid=True), ForeignKey("auth.users.id", ondelete="SET NULL"))
    resolved_at = Column(DateTime(timezone=True))
    resolution_notes = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

class Report(Base):
    __tablename__ = "reports"
    __table_args__ = {"schema": "ops"}

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    created_by = Column(UUID(as_uuid=True), ForeignKey("auth.users.id"), nullable=False)
    report_type = Column(String(50), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text)
    parameters = Column(JSONB)
    filters = Column(JSONB)
    format = Column(String(10), default="pdf", nullable=False)
    storage_path = Column(String(512))
    status = Column(String(20), default="pending", nullable=False)
    file_size_bytes = Column(BigInteger)
    generated_at = Column(DateTime(timezone=True))
    expires_at = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

class Notification(Base):
    __tablename__ = "notifications"
    __table_args__ = {"schema": "ops"}

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("auth.users.id", ondelete="CASCADE"), nullable=False)
    channel = Column(String(20), default="in_app", nullable=False)
    category = Column(String(50), nullable=False)
    priority = Column(String(20), default="normal", nullable=False)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    metadata_payload = Column("metadata", JSONB)
    is_read = Column(Boolean, default=False, nullable=False)
    read_at = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
