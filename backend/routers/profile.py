from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import database
import models
import schemas
import auth

router = APIRouter(prefix="/profile", tags=["Profiles"])

@router.get("", response_model=schemas.ProfileResponse)
def get_profile(current_user: models.User = Depends(auth.get_current_user)):
    if not current_user.profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found. Please complete onboarding."
        )
    return current_user.profile

@router.post("", response_model=schemas.ProfileResponse)
def create_or_update_profile(
    profile_in: schemas.ProfileCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    profile = current_user.profile
    if profile:
        # Update existing
        profile.age = profile_in.age
        profile.average_cycle_length = profile_in.average_cycle_length
        profile.average_period_length = profile_in.average_period_length
        profile.last_period_start = profile_in.last_period_start
        profile.profile_type = profile_in.profile_type
    else:
        # Create new
        profile = models.Profile(
            user_id=current_user.id,
            age=profile_in.age,
            average_cycle_length=profile_in.average_cycle_length,
            average_period_length=profile_in.average_period_length,
            last_period_start=profile_in.last_period_start,
            profile_type=profile_in.profile_type
        )
        db.add(profile)
    
    # When creating/updating a profile, let's also seed the first period log automatically
    # based on the last_period_start to help calendar predictions look correct.
    first_log = db.query(models.PeriodLog).filter(
        models.PeriodLog.user_id == current_user.id,
        models.PeriodLog.start_date == profile_in.last_period_start
    ).first()
    
    if not first_log:
        from datetime import datetime, timedelta
        # Estimate end date
        try:
            start_date_obj = datetime.strptime(profile_in.last_period_start, "%Y-%m-%d")
            end_date_obj = start_date_obj + timedelta(days=profile_in.average_period_length - 1)
            end_date_str = end_date_obj.strftime("%Y-%m-%d")
        except ValueError:
            end_date_str = None

        new_period = models.PeriodLog(
            user_id=current_user.id,
            start_date=profile_in.last_period_start,
            end_date=end_date_str
        )
        db.add(new_period)

    db.commit()
    db.refresh(profile)
    return profile
