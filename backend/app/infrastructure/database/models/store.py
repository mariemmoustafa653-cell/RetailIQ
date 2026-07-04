from sqlalchemy import Boolean, Column, Date, DateTime, Float, ForeignKey, Integer, String, Text, SmallInteger
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.infrastructure.database.base import Base

class StoreType(Base):
    __tablename__ = "store_types"
    __table_args__ = {"schema": "store"}

    code = Column(String(1), primary_key=True)
    label = Column(String(50), nullable=False)
    description = Column(Text)

class Assortment(Base):
    __tablename__ = "assortments"
    __table_args__ = {"schema": "store"}

    code = Column(String(1), primary_key=True)
    label = Column(String(50), nullable=False)
    description = Column(Text)

class State(Base):
    __tablename__ = "states"
    __table_args__ = {"schema": "store"}

    code = Column(String(10), primary_key=True)
    name = Column(String(100), nullable=False)

class Store(Base):
    __tablename__ = "stores"
    __table_args__ = {"schema": "store"}

    id = Column(Integer, primary_key=True)
    store_code = Column(String(20), unique=True, nullable=False)
    store_type = Column(String(1), ForeignKey("store.store_types.code"), nullable=False)
    assortment = Column(String(1), ForeignKey("store.assortments.code"), nullable=False)
    competition_distance = Column(Integer)
    competition_open_since_month = Column(SmallInteger)
    competition_open_since_year = Column(SmallInteger)
    promo2_participating = Column(Boolean, default=False, nullable=False)
    promo2_since_week = Column(SmallInteger)
    promo2_since_year = Column(SmallInteger)
    promo2_interval = Column(String(40))
    state_code = Column(String(10), ForeignKey("store.states.code"))
    city = Column(String(100))
    latitude = Column(Float)
    longitude = Column(Float)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    type_rel = relationship("StoreType", lazy="joined")
    assortment_rel = relationship("Assortment", lazy="joined")
    state_rel = relationship("State", lazy="joined")

class Holiday(Base):
    __tablename__ = "holidays"
    __table_args__ = {"schema": "store"}

    id = Column(Integer, primary_key=True, autoincrement=True)
    holiday_date = Column(Date, nullable=False)
    holiday_type = Column(String(1), nullable=False)
    state_code = Column(String(10), ForeignKey("store.states.code"))
    name = Column(String(100))
    is_school_holiday = Column(Boolean, default=False, nullable=False)
