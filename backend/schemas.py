from pydantic import BaseModel, Field
from typing import Optional, List

class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    password: str = Field(..., min_length=6)

class UserResponse(BaseModel):
    id: int
    username: str

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

class ProfileCreate(BaseModel):
    age: int = Field(..., gt=0)
    average_cycle_length: int = Field(28, ge=20, le=45)
    average_period_length: int = Field(5, ge=1, le=14)
    last_period_start: str  # YYYY-MM-DD
    profile_type: str  # 'regular' or 'irregular'

class ProfileResponse(BaseModel):
    id: int
    user_id: int
    age: int
    average_cycle_length: int
    average_period_length: int
    last_period_start: str
    profile_type: str

    class Config:
        from_attributes = True

class DailyLogCreate(BaseModel):
    date: str  # YYYY-MM-DD
    hydration_count: Optional[int] = 0
    mood: Optional[str] = None
    symptoms: Optional[str] = ""  # Comma separated
    pad_packed: Optional[bool] = False
    logged_foods: Optional[str] = ""
    logged_exercises: Optional[str] = ""

class DailyLogResponse(BaseModel):
    id: int
    user_id: int
    date: str
    hydration_count: int
    mood: Optional[str]
    symptoms: Optional[str]
    pad_packed: bool
    logged_foods: Optional[str]
    logged_exercises: Optional[str]

    class Config:
        from_attributes = True

class PeriodLogCreate(BaseModel):
    start_date: str  # YYYY-MM-DD
    end_date: Optional[str] = None  # YYYY-MM-DD

class PeriodLogResponse(BaseModel):
    id: int
    user_id: int
    start_date: str
    end_date: Optional[str]

    class Config:
        from_attributes = True

# Aggregated dashboard responses
class DashboardResponse(BaseModel):
    has_profile: bool
    profile: Optional[ProfileResponse] = None
    current_phase: Optional[str] = None  # menstrual, follicular, ovulation, luteal, unknown
    phase_days_remaining: Optional[int] = None
    days_until_next_period: Optional[int] = None
    next_period_prediction: Optional[str] = None
    daily_check_in_complete: bool
    today_log: Optional[DailyLogResponse] = None
