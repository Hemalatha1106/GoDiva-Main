from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, Date, JSON
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)

    profile = relationship("Profile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    daily_logs = relationship("DailyLog", back_populates="user", cascade="all, delete-orphan")
    period_logs = relationship("PeriodLog", back_populates="user", cascade="all, delete-orphan")


class Profile(Base):
    __tablename__ = "profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    age = Column(Integer, nullable=False)
    average_cycle_length = Column(Integer, nullable=False, default=28)
    average_period_length = Column(Integer, nullable=False, default=5)
    last_period_start = Column(String, nullable=False)  # ISO date string YYYY-MM-DD
    profile_type = Column(String, nullable=False)       # 'regular' or 'irregular' (which is PCOS/PCOD)

    user = relationship("User", back_populates="profile")


class DailyLog(Base):
    __tablename__ = "daily_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    date = Column(String, nullable=False, index=True)  # YYYY-MM-DD
    hydration_count = Column(Integer, default=0)
    mood = Column(String, nullable=True)               # e.g., 'happy', 'tired', 'cramps', etc.
    symptoms = Column(String, nullable=True)           # Comma-separated values, e.g., 'cramps,headache,fatigue'
    pad_packed = Column(Boolean, default=False)
    logged_foods = Column(String, nullable=True, default="")
    logged_exercises = Column(String, nullable=True, default="")

    user = relationship("User", back_populates="daily_logs")


class PeriodLog(Base):
    __tablename__ = "period_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    start_date = Column(String, nullable=False)        # YYYY-MM-DD
    end_date = Column(String, nullable=True)           # YYYY-MM-DD (can be null if ongoing)

    user = relationship("User", back_populates="period_logs")
