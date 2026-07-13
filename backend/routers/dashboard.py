from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
import database
import models
import schemas
import auth
from typing import Optional

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

def parse_date(date_str: str) -> datetime:
    return datetime.strptime(date_str, "%Y-%m-%d")

@router.get("", response_model=schemas.DashboardResponse)
def get_dashboard_data(
    today: str,  # Client local date: YYYY-MM-DD
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    profile = current_user.profile
    if not profile:
        return schemas.DashboardResponse(
            has_profile=False,
            profile=None,
            current_phase=None,
            phase_days_remaining=None,
            days_until_next_period=None,
            next_period_prediction=None,
            daily_check_in_complete=False,
            today_log=None
        )

    # Parse dates
    try:
        today_date = parse_date(today)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid date format. Use YYYY-MM-DD"
        )

    # Retrieve latest start date from period logs, fall back to profile.last_period_start
    latest_period = db.query(models.PeriodLog).filter(
        models.PeriodLog.user_id == current_user.id
    ).order_by(models.PeriodLog.start_date.desc()).first()

    last_period_str = latest_period.start_date if latest_period else profile.last_period_start
    
    try:
        last_period_date = parse_date(last_period_str)
    except ValueError:
        last_period_date = today_date - timedelta(days=28) # Fallback safe date

    delta_days = (today_date - last_period_date).days

    # Load today's log
    today_log = db.query(models.DailyLog).filter(
        models.DailyLog.user_id == current_user.id,
        models.DailyLog.date == today
    ).first()

    # Determine if daily check-in is complete (if log exists and has any of: hydration > 0, mood set, or symptoms set)
    check_in_complete = False
    if today_log:
        check_in_complete = bool(
            today_log.mood is not None or 
            (today_log.symptoms and len(today_log.symptoms.strip()) > 0) or 
            today_log.hydration_count > 0
        )

    # Logic for Regular vs Irregular cycle profiles
    if profile.profile_type == "regular":
        C = profile.average_cycle_length
        P = profile.average_period_length
        
        # Calculate current cycle day (1-indexed)
        cycle_day = (delta_days % C) + 1
        
        # Define cycle phases
        # For a standard cycle (e.g. 28 days, period 5 days):
        # Menstrual: Days 1 to P
        # Follicular: Days P+1 to Ovulation Start - 1 (e.g., 6 to 11)
        # Ovulation: 5-day window centered on Day C - 14 (e.g., Day 12 to 16 for C=28)
        # Luteal: Day Ovulation End + 1 to C (e.g., Day 17 to 28)
        ovulation_mid = C - 14
        ovulation_start = max(P + 1, ovulation_mid - 2)
        ovulation_end = min(C - 2, ovulation_mid + 2)
        
        if 1 <= cycle_day <= P:
            phase = "menstrual"
            days_remaining = P - cycle_day + 1
        elif P < cycle_day < ovulation_start:
            phase = "follicular"
            days_remaining = ovulation_start - cycle_day
        elif ovulation_start <= cycle_day <= ovulation_end:
            phase = "ovulation"
            days_remaining = ovulation_end - cycle_day + 1
        else:
            phase = "luteal"
            days_remaining = C - cycle_day + 1

        # Calculate days until next period
        if 1 <= cycle_day <= P:
            # Currently menstruating
            days_until_next = 0
        else:
            days_until_next = C - cycle_day + 1

        # Predict next period start date
        cycles_elapsed = delta_days // C
        next_period_date = last_period_date + timedelta(days=C * (cycles_elapsed + 1))
        next_period_str = next_period_date.strftime("%Y-%m-%d")

    else:
        # Irregular Mode (PCOS/PCOD)
        # Predictions are disabled or marked as variable.
        phase = "irregular_cycle"
        # We can display how long the current cycle is going
        days_remaining = 0
        days_until_next = None
        next_period_str = None

    # Cast profile to schemas response format
    profile_response = schemas.ProfileResponse.model_validate(profile)
    
    # Cast log to schema response if exists
    today_log_response = None
    if today_log:
        today_log_response = schemas.DailyLogResponse.model_validate(today_log)

    return schemas.DashboardResponse(
        has_profile=True,
        profile=profile_response,
        current_phase=phase,
        phase_days_remaining=days_remaining,
        days_until_next_period=days_until_next,
        next_period_prediction=next_period_str,
        daily_check_in_complete=check_in_complete,
        today_log=today_log_response
    )
