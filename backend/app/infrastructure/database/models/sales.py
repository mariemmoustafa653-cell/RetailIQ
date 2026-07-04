from sqlalchemy import BigInteger, Boolean, Column, Date, DateTime, ForeignKey, Integer, String, SmallInteger, Numeric
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.infrastructure.database.base import Base

class DailySale(Base):
    __tablename__ = "daily_sales"
    __table_args__ = {"schema": "sales"}
    # Note: sqlalchemy might need specific config for partitioned tables,
    # but declarative base will just map to the existing partitioned table.

    id = Column(BigInteger, primary_key=True, autoincrement=True)
    store_id = Column(Integer, ForeignKey("store.stores.id"), nullable=False)
    sale_date = Column(Date, primary_key=True, nullable=False)  # included in PK for partitioning
    sales_amount = Column(Integer, nullable=False)
    customers = Column(Integer, nullable=False)
    is_open = Column(Boolean, nullable=False)
    is_promo = Column(Boolean, default=False, nullable=False)
    state_holiday = Column(String(1), default='0', nullable=False)
    is_school_holiday = Column(Boolean, default=False, nullable=False)
    loaded_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

class MonthlyAggregate(Base):
    __tablename__ = "monthly_aggregates"
    __table_args__ = {"schema": "sales"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    store_id = Column(Integer, ForeignKey("store.stores.id"), nullable=False)
    year = Column(SmallInteger, nullable=False)
    month = Column(SmallInteger, nullable=False)
    total_sales = Column(BigInteger, nullable=False)
    total_customers = Column(BigInteger, nullable=False)
    open_days = Column(Integer, nullable=False)
    promo_days = Column(Integer, nullable=False)
    avg_daily_sales = Column(Numeric(12, 2), nullable=False)
    avg_daily_customers = Column(Numeric(12, 2), nullable=False)
    computed_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

class YearlyAggregate(Base):
    __tablename__ = "yearly_aggregates"
    __table_args__ = {"schema": "sales"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    store_id = Column(Integer, ForeignKey("store.stores.id"), nullable=False)
    year = Column(SmallInteger, nullable=False)
    total_sales = Column(BigInteger, nullable=False)
    total_customers = Column(BigInteger, nullable=False)
    open_days = Column(Integer, nullable=False)
    avg_daily_sales = Column(Numeric(12, 2), nullable=False)
    computed_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
