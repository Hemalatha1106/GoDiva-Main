from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
import database
import models
import schemas
import auth
from typing import List, Optional

router = APIRouter(prefix="/tracker", tags=["Tracking"])

@router.get("/today", response_model=schemas.DailyLogResponse)
def get_daily_log(
    date: str, # Format: YYYY-MM-DD
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    log = db.query(models.DailyLog).filter(
        models.DailyLog.user_id == current_user.id,
        models.DailyLog.date == date
    ).first()
    
    if not log:
        # Create an empty template for today if it doesn't exist
        log = models.DailyLog(
            user_id=current_user.id,
            date=date,
            hydration_count=0,
            mood=None,
            symptoms="",
            pad_packed=False,
            logged_foods="",
            logged_exercises=""
        )
        db.add(log)
        db.commit()
        db.refresh(log)
    
    return log

@router.post("/log", response_model=schemas.DailyLogResponse)
def update_daily_log(
    log_in: schemas.DailyLogCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    log = db.query(models.DailyLog).filter(
        models.DailyLog.user_id == current_user.id,
        models.DailyLog.date == log_in.date
    ).first()
    
    if not log:
        log = models.DailyLog(user_id=current_user.id, date=log_in.date)
        db.add(log)
        
    log.hydration_count = log_in.hydration_count
    log.mood = log_in.mood
    log.symptoms = log_in.symptoms
    log.pad_packed = log_in.pad_packed
    log.logged_foods = log_in.logged_foods
    log.logged_exercises = log_in.logged_exercises
    
    db.commit()
    db.refresh(log)
    return log

@router.get("/periods", response_model=List[schemas.PeriodLogResponse])
def get_periods(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    return db.query(models.PeriodLog).filter(
        models.PeriodLog.user_id == current_user.id
    ).order_by(models.PeriodLog.start_date.desc()).all()

@router.post("/period", response_model=schemas.PeriodLogResponse)
def add_period_log(
    period_in: schemas.PeriodLogCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    # Check if a log with the same start_date already exists
    existing = db.query(models.PeriodLog).filter(
        models.PeriodLog.user_id == current_user.id,
        models.PeriodLog.start_date == period_in.start_date
    ).first()
    
    if existing:
        existing.end_date = period_in.end_date
        db.commit()
        db.refresh(existing)
        return existing
        
    new_period = models.PeriodLog(
        user_id=current_user.id,
        start_date=period_in.start_date,
        end_date=period_in.end_date
    )
    db.add(new_period)
    
    # Update profile's last_period_start if this is the latest start date
    profile = current_user.profile
    if profile:
        try:
            current_latest = datetime.strptime(profile.last_period_start, "%Y-%m-%d")
            new_start = datetime.strptime(period_in.start_date, "%Y-%m-%d")
            if new_start > current_latest:
                profile.last_period_start = period_in.start_date
        except ValueError:
            profile.last_period_start = period_in.start_date
            
    db.commit()
    db.refresh(new_period)
    return new_period

@router.put("/period/{period_id}", response_model=schemas.PeriodLogResponse)
def update_period_log(
    period_id: int,
    period_in: schemas.PeriodLogCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    period = db.query(models.PeriodLog).filter(
        models.PeriodLog.id == period_id,
        models.PeriodLog.user_id == current_user.id
    ).first()
    
    if not period:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Period log not found"
        )
        
    period.start_date = period_in.start_date
    period.end_date = period_in.end_date
    db.commit()
    db.refresh(period)
    return period

@router.delete("/period/{period_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_period_log(
    period_id: int,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    period = db.query(models.PeriodLog).filter(
        models.PeriodLog.id == period_id,
        models.PeriodLog.user_id == current_user.id
    ).first()
    
    if not period:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Period log not found"
        )
        
    db.delete(period)
    db.commit()
    return
