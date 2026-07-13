from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
import database
import models
import schemas
import auth
from collections import Counter
from typing import List, Dict, Any

router = APIRouter(prefix="/insights", tags=["Insights"])

@router.get("", response_model=Dict[str, Any])
def get_insights(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    profile = current_user.profile
    if not profile:
        return {
            "average_cycle_length": 0,
            "average_period_duration": 0,
            "most_common_symptoms": [],
            "hydration_consistency": 0,
            "hydration_history": [],
            "mood_distribution": [],
            "cycle_history": []
        }

    # 1. Fetch period logs to calculate averages and cycle history
    period_logs = db.query(models.PeriodLog).filter(
        models.PeriodLog.user_id == current_user.id
    ).order_by(models.PeriodLog.start_date.asc()).all()

    # Calculate average cycle length & period duration
    cycle_lengths = []
    period_durations = []
    cycle_history = []

    for i, log in enumerate(period_logs):
        start_dt = datetime.strptime(log.start_date, "%Y-%m-%d")
        
        # Calculate duration of this period if it has an end date
        if log.end_date:
            end_dt = datetime.strptime(log.end_date, "%Y-%m-%d")
            duration = (end_dt - start_dt).days + 1
            period_durations.append(duration)
            
        # Calculate cycle length (days between start of this period and start of next period)
        if i < len(period_logs) - 1:
            next_start_dt = datetime.strptime(period_logs[i+1].start_date, "%Y-%m-%d")
            cycle_len = (next_start_dt - start_dt).days
            cycle_lengths.append(cycle_len)
            
        cycle_history.append({
            "id": log.id,
            "start_date": log.start_date,
            "end_date": log.end_date,
            "duration": ((datetime.strptime(log.end_date, "%Y-%m-%d") - start_dt).days + 1) if log.end_date else None
        })

    avg_cycle = int(sum(cycle_lengths) / len(cycle_lengths)) if cycle_lengths else profile.average_cycle_length
    avg_period = int(sum(period_durations) / len(period_durations)) if period_durations else profile.average_period_length

    # 2. Fetch daily logs for symptoms, moods, and hydration (limit to last 30 days)
    daily_logs = db.query(models.DailyLog).filter(
        models.DailyLog.user_id == current_user.id
    ).order_by(models.DailyLog.date.desc()).limit(30).all()

    # Symptoms count
    symptom_list = []
    moods_logged = []
    hydration_days = 0
    days_with_logs = len(daily_logs)
    hydration_history = []

    # Process daily logs in chronological order for the history chart
    for log in reversed(daily_logs):
        # Symptoms
        if log.symptoms:
            # Parse comma-separated list
            parts = [s.strip() for s in log.symptoms.split(",") if s.strip()]
            symptom_list.extend(parts)
        
        # Mood
        if log.mood:
            moods_logged.append(log.mood)
            
        # Hydration (met goal of say 8 glasses)
        if log.hydration_count >= 8:
            hydration_days += 1
            
        # Format hydration log for the chart
        # Parse date to show simpler label like "Jul 12"
        try:
            dt = datetime.strptime(log.date, "%Y-%m-%d")
            lbl = dt.strftime("%b %d")
        except ValueError:
            lbl = log.date
            
        hydration_history.append({
            "date": lbl,
            "glasses": log.hydration_count
        })

    # Most common symptoms
    symptom_counts = Counter(symptom_list)
    most_common_symptoms = [
        {"symptom": k, "count": v} for k, v in symptom_counts.most_common(5)
    ]

    # Mood patterns
    mood_counts = Counter(moods_logged)
    total_moods = len(moods_logged)
    mood_distribution = [
        {
            "name": k.capitalize(),
            "value": v,
            "percentage": int((v / total_moods) * 100) if total_moods > 0 else 0
        } for k, v in mood_counts.items()
    ]

    # Hydration consistency percentage
    consistency = int((hydration_days / days_with_logs) * 100) if days_with_logs > 0 else 0

    return {
        "average_cycle_length": avg_cycle,
        "average_period_duration": avg_period,
        "most_common_symptoms": most_common_symptoms,
        "hydration_consistency": consistency,
        "hydration_history": hydration_history,
        "mood_distribution": mood_distribution,
        "cycle_history": list(reversed(cycle_history))
    }
