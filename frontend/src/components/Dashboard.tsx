import React, { useState } from 'react';
import { 
  StyleSheet, Text, View, ScrollView, TouchableOpacity, 
  Modal, Platform, Alert, Dimensions 
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { 
  Droplet, Flower2, Heart, Plus, Check, 
  Sparkles, Salad, Dumbbell, Calendar, 
  X, CheckSquare, AlertCircle, Lightbulb, Ban 
} from 'lucide-react-native';
import { DashboardState, DailyLog } from '../types';

interface DashboardProps {
  state: DashboardState;
  onUpdateLog: (log: Omit<DailyLog, 'id' | 'user_id'>) => Promise<void>;
  onLogPeriodStart: () => Promise<void>;
}

interface PhaseDetail {
  label: string;
  emoji: string;
  color: string;
  accentColor: string;
  bgColor: string;
  textColor: string;
  waterGoal: string;
  waterTip: string;
  focus: string;
  foods: string[];
  snacks?: string[];
  avoidFoods: string[];
  exercise: string;
  energy: string;
  wellnessTip: string;
}

const PHASE_DETAILS: Record<string, PhaseDetail> = {
  menstrual: {
    label: 'Menstrual Phase',
    emoji: '🩸',
    color: '#E17FA0',
    accentColor: '#E17FA0',
    bgColor: '#FFF3F7',
    textColor: '#C7548A',
    waterGoal: '2.0–2.5 L',
    waterTip: 'Warm water or herbal teas are highly soothing and help with cramps & headaches.',
    focus: 'Iron + Vitamin C',
    foods: ['Spinach', 'Lentils', 'Beans', 'Lean meat', 'Tofu', 'Oranges', 'Kiwi', 'Strawberries', 'Bell peppers', 'Pumpkin seeds', 'Almonds', 'Dark chocolate (70%+ cocoa)', 'Salmon', 'Walnuts', 'Chia seeds'],
    avoidFoods: ['Excess salty foods', 'Heavy fried foods', 'Excess alcohol', 'Large amounts of caffeine if it worsens symptoms'],
    exercise: 'Walking, Gentle stretching, Yoga, Light mobility exercises',
    energy: 'Low energy — prioritize rest and cozy activities.',
    wellnessTip: 'Be kind to yourself—rest is productive too.'
  },
  follicular: {
    label: 'Follicular Phase',
    emoji: '🌱',
    color: '#C79EE8',
    accentColor: '#C79EE8',
    bgColor: '#F0E6FB',
    textColor: '#8A58B9',
    waterGoal: '2.0–2.5 L',
    waterTip: 'Support rising estrogen with consistent hydration.',
    focus: 'Protein + Fiber + Fresh Produce',
    foods: ['Chicken', 'Eggs', 'Fish', 'Greek yogurt', 'Apples', 'Berries', 'Pineapple', 'Broccoli', 'Carrots', 'Bell peppers', 'Brown rice', 'Oats', 'Quinoa'],
    avoidFoods: ['Highly processed sugary foods', 'Refined carbohydrates in large amounts'],
    exercise: 'Strength training, Cycling, Running, Dancing',
    energy: 'Rising energy — perfect time for productivity and planning.',
    wellnessTip: 'Your energy is rising—perfect time for starting new projects.'
  },
  ovulation: {
    label: 'Ovulation Phase',
    emoji: '🌼',
    color: '#FFB594',
    accentColor: '#FFB594',
    bgColor: '#FFF5F0',
    textColor: '#C7673C',
    waterGoal: '2.5–3.0 L',
    waterTip: 'Boost hydration to match your metabolic peak.',
    focus: 'Antioxidants + Hydration + Balanced Meals',
    foods: ['Watermelon', 'Citrus fruits', 'Berries', 'Avocado', 'Nuts', 'Olive oil', 'Lean proteins', 'Leafy greens'],
    avoidFoods: ['Alcohol', 'Heavy red meats'],
    exercise: 'HIIT (if comfortable), Sports, Gym workouts, Long walks',
    energy: 'Energy peak — confidence and physical performance are at their highest.',
    wellnessTip: 'Social peak & high confidence — great for socializing and speaking.'
  },
  luteal: {
    label: 'Luteal Phase',
    emoji: '🌙',
    color: '#7F77DD',
    accentColor: '#7F77DD',
    bgColor: '#F3F2FD',
    textColor: '#534AB7',
    waterGoal: '2.3–2.8 L',
    waterTip: 'Consistent hydration helps reduce bloating & fluid retention.',
    focus: 'Magnesium + Fiber',
    foods: ['Bananas', 'Almonds', 'Pumpkin seeds', 'Sweet potatoes', 'Oats', 'Brown rice', 'Eggs', 'Chicken', 'Tofu', 'Fruits', 'Vegetables', 'Whole grains'],
    snacks: ['Banana with peanut butter', 'Greek yogurt', 'Nuts', 'Dark chocolate (in moderation)'],
    avoidFoods: ['Highly processed sugary foods', 'Excess salty snacks', 'Too much caffeine (worsens anxiety/sleep)'],
    exercise: 'Walking, Pilates, Yoga, Moderate strength training',
    energy: 'Turning inward — manage stress and prepare for cycle reset.',
    wellnessTip: 'Prioritize good sleep and stress management this week.'
  },
  irregular_cycle: {
    label: 'Irregular / PCOS Mode',
    emoji: '🌸',
    color: '#4FA98C',
    accentColor: '#4FA98C',
    bgColor: '#E1F5EE',
    textColor: '#2E5F51',
    waterGoal: '2.0–3.0 L',
    waterTip: 'Stay consistently hydrated based on your daily activity level.',
    focus: 'Anti-inflammatory + Low-Glycemic Nutrition',
    foods: ['Lean proteins', 'High-fiber vegetables', 'Whole grains', 'Beans & lentils', 'Nuts & seeds', 'Healthy fats (olive oil, avocado)'],
    avoidFoods: ['Sugar-sweetened drinks', 'Highly processed snacks', 'Refined carbohydrates in large amounts'],
    exercise: 'Walking, Strength training, Yoga, Cycling, Swimming',
    energy: 'Varying energy — customize schedules according to how you feel.',
    wellnessTip: 'Listen to your body today—keep active at your own comfortable pace.'
  }
};

const MOODS = [
  { key: 'happy', emoji: '😊', label: 'Happy' },
  { key: 'tired', emoji: '😴', label: 'Tired' },
  { key: 'cramps', emoji: '😖', label: 'Cramps' },
  { key: 'irritated', emoji: '😡', label: 'Irritated' },
  { key: 'low', emoji: '😔', label: 'Low' },
  { key: 'calm', emoji: '😌', label: 'Calm' },
];

const SYMPTOMS_LIST = [
  'Headache', 'Cramps', 'Acne', 'Back pain', 
  'Bloating', 'Breast tenderness', 'Fatigue', 'Nausea'
];

export default function Dashboard({ state, onUpdateLog, onLogPeriodStart }: DashboardProps) {
  const { profile, current_phase, phase_days_remaining, days_until_next_period, next_period_prediction, daily_check_in_complete, today_log } = state;
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [reminderDismissed, setReminderDismissed] = useState(false);

  // Check-in modal state
  const [checkInMood, setCheckInMood] = useState('');
  const [checkInGlasses, setCheckInGlasses] = useState(0);
  const [checkInSymptoms, setCheckInSymptoms] = useState<string[]>([]);
  const [checkInPadPacked, setCheckInPadPacked] = useState(false);

  if (!profile) return null;

  const phase = current_phase ? PHASE_DETAILS[current_phase] : PHASE_DETAILS.menstrual;
  const isPCOSMode = profile.profile_type === 'irregular';

  const loggedFoodsList = today_log?.logged_foods ? today_log.logged_foods.split(',').filter(Boolean) : [];
  const loggedExercisesList = today_log?.logged_exercises ? today_log.logged_exercises.split(',').filter(Boolean) : [];

  // Completion calculation
  const waterGlasses = today_log?.hydration_count || 0;
  const waterScore = Math.min(40, (waterGlasses / 8) * 40);
  const foodScore = Math.min(30, loggedFoodsList.length * 15);
  const exerciseScore = Math.min(30, loggedExercisesList.length * 30);
  const totalCompletion = Math.round(waterScore + foodScore + exerciseScore);

  let progressMessage = "Let's start today's wellness journey!";
  if (totalCompletion > 0 && totalCompletion <= 30) {
    progressMessage = "Great start! Every little step counts. 🌱";
  } else if (totalCompletion > 30 && totalCompletion <= 69) {
    progressMessage = "You're doing fantastic! Over halfway. ⚡";
  } else if (totalCompletion > 69 && totalCompletion < 100) {
    progressMessage = "Almost there! Excellent care. ✨";
  } else if (totalCompletion >= 100) {
    progressMessage = "100% Completed! 🎉 Outstanding job!";
  }

  // Individual levels
  const hydrationPct = Math.min(100, Math.round((waterGlasses / 8) * 100));
  let hydrationStatus = "Not started yet";
  if (waterGlasses > 0 && waterGlasses < 4) {
    hydrationStatus = "Getting started 💧";
  } else if (waterGlasses >= 4 && waterGlasses < 8) {
    hydrationStatus = "On track! 🌊";
  } else if (waterGlasses >= 8) {
    hydrationStatus = "Fully Hydrated! 🏆";
  }

  const nutritionPct = Math.min(100, Math.round((loggedFoodsList.length / 3) * 100));
  let nutritionStatus = "Not logged yet";
  if (loggedFoodsList.length === 1) {
    nutritionStatus = "Nourishing 🌱";
  } else if (loggedFoodsList.length === 2) {
    nutritionStatus = "Balanced 🥑";
  } else if (loggedFoodsList.length >= 3) {
    nutritionStatus = "Goal reached! 🌟";
  }

  const movementPct = Math.min(100, Math.round((loggedExercisesList.length / 1) * 100));
  let movementStatus = "No active log";
  if (loggedExercisesList.length >= 1) {
    movementStatus = "Active! ⚡";
  } else {
    movementStatus = "Resting 🛌";
  }

  const toggleLoggedFood = async (food: string) => {
    let newList;
    if (loggedFoodsList.includes(food)) {
      newList = loggedFoodsList.filter(f => f !== food);
    } else {
      newList = [...loggedFoodsList, food];
    }
    await onUpdateLog({
      date: today_log?.date || new Date().toISOString().split('T')[0],
      hydration_count: today_log?.hydration_count || 0,
      mood: today_log?.mood || null,
      symptoms: today_log?.symptoms || '',
      pad_packed: today_log?.pad_packed || false,
      logged_foods: newList.join(','),
      logged_exercises: today_log?.logged_exercises || ''
    });
  };

  const toggleLoggedExercise = async (ex: string) => {
    let newList;
    if (loggedExercisesList.includes(ex)) {
      newList = loggedExercisesList.filter(e => e !== ex);
    } else {
      newList = [...loggedExercisesList, ex];
    }
    await onUpdateLog({
      date: today_log?.date || new Date().toISOString().split('T')[0],
      hydration_count: today_log?.hydration_count || 0,
      mood: today_log?.mood || null,
      symptoms: today_log?.symptoms || '',
      pad_packed: today_log?.pad_packed || false,
      logged_foods: today_log?.logged_foods || '',
      logged_exercises: newList.join(',')
    });
  };

  const handleOpenCheckIn = () => {
    if (today_log) {
      setCheckInMood(today_log.mood || '');
      setCheckInGlasses(today_log.hydration_count || 0);
      setCheckInSymptoms(today_log.symptoms ? today_log.symptoms.split(',').filter(Boolean) : []);
      setCheckInPadPacked(today_log.pad_packed || false);
    } else {
      setCheckInMood('');
      setCheckInGlasses(0);
      setCheckInSymptoms([]);
      setCheckInPadPacked(false);
    }
    setShowCheckIn(true);
  };

  const handleSaveCheckIn = async () => {
    await onUpdateLog({
      date: today_log?.date || new Date().toISOString().split('T')[0],
      hydration_count: checkInGlasses,
      mood: checkInMood || null,
      symptoms: checkInSymptoms.join(','),
      pad_packed: checkInPadPacked,
      logged_foods: today_log?.logged_foods || '',
      logged_exercises: today_log?.logged_exercises || ''
    });
    setShowCheckIn(false);
  };

  const toggleSymptom = (sym: string) => {
    if (checkInSymptoms.includes(sym)) {
      setCheckInSymptoms(checkInSymptoms.filter(s => s !== sym));
    } else {
      setCheckInSymptoms([...checkInSymptoms, sym]);
    }
  };

  const showPadReminderAlert = 
    !isPCOSMode && 
    days_until_next_period !== null && 
    days_until_next_period > 0 && 
    days_until_next_period <= 5 && 
    !today_log?.pad_packed && 
    !reminderDismissed;

  // SVG parameters
  const size = 160;
  const strokeWidth = 8;
  const center = size / 2;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = isPCOSMode 
    ? 0 
    : circumference - (circumference * Math.max(0, days_until_next_period || 0)) / profile.average_cycle_length;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      
      {/* Smart Pad Alert */}
      {showPadReminderAlert && (
        <View style={styles.padAlert}>
          <View style={styles.alertHeader}>
            <AlertCircle size={18} color="#C7548A" />
            <Text style={styles.alertTitle}>Upcoming Cycle Alert</Text>
          </View>
          <Text style={styles.alertText}>
            Your period is expected in <Text style={{fontWeight: '800'}}>{days_until_next_period} days</Text>. Don't forget to pack your sanitary pads today!
          </Text>
          <View style={styles.alertActions}>
            <TouchableOpacity 
              style={styles.alertBtnConfirm}
              onPress={async () => {
                if (today_log) {
                  await onUpdateLog({ ...today_log, pad_packed: true });
                }
              }}
            >
              <Text style={styles.alertBtnConfirmText}>Yes, I packed them</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.alertBtnDismiss}
              onPress={() => setReminderDismissed(true)}
            >
              <Text style={styles.alertBtnDismissText}>Remind me later</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Wheel Gauge Hero Card */}
      <View style={styles.heroCard}>
        <View style={styles.heroLayout}>
          {/* SVG Circular Progress */}
          <View style={styles.circleContainer}>
            <Svg width={size} height={size}>
              <Circle 
                cx={center}
                cy={center}
                r={radius}
                stroke="#FFF3F7"
                strokeWidth={strokeWidth}
                fill="transparent"
              />
              <Circle 
                cx={center}
                cy={center}
                r={radius}
                stroke={phase.accentColor}
                strokeWidth={strokeWidth}
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                transform={`rotate(-90 ${center} ${center})`}
              />
            </Svg>
            <View style={styles.circleLabelContainer}>
              {isPCOSMode ? (
                <>
                  <Flower2 size={24} color="#E17FA0" />
                  <Text style={styles.circleTitle}>Irregular</Text>
                  <Text style={styles.circleSubtitle}>PCOS Profile</Text>
                </>
              ) : (
                <>
                  <Text style={styles.circleSmallText}>Expected in</Text>
                  <Text style={styles.circleBigText}>
                    {days_until_next_period === 0 ? 'Today' : `${days_until_next_period}d`}
                  </Text>
                  <Text style={styles.circleSmallText}>
                    {next_period_prediction ? next_period_prediction : 'Active'}
                  </Text>
                </>
              )}
            </View>
          </View>

          {/* Phase Information Banner */}
          <View style={styles.phaseInfo}>
            <View style={[styles.badge, { backgroundColor: phase.accentColor }]}>
              <Text style={styles.badgeText}>{phase.label.toUpperCase()}</Text>
            </View>
            
            <Text style={styles.phaseTitle}>
              {isPCOSMode 
                ? 'Irregular Cycle Mode Active' 
                : days_until_next_period === 0 
                ? 'Your cycle is expected today'
                : `Next cycle in ${days_until_next_period} days`
              }
            </Text>

            <TouchableOpacity 
              style={styles.checkInBtn}
              onPress={handleOpenCheckIn}
            >
              {daily_check_in_complete ? <CheckSquare size={14} color="#fff" /> : <Plus size={14} color="#fff" />}
              <Text style={styles.checkInBtnText}>
                {daily_check_in_complete ? 'Edit Daily Check-in' : 'Start Daily Check-in'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Grid: Mood and Smart Pad checkboxes */}
      <View style={styles.widgetsGrid}>
        
        {/* Mood Tracker */}
        <View style={styles.widgetCard}>
          <View style={styles.widgetHeader}>
            <Heart size={16} color="#E17FA0" />
            <Text style={styles.widgetTitle}>Mood Today</Text>
          </View>
          <View style={styles.moodsContainer}>
            {MOODS.map((m) => (
              <TouchableOpacity
                key={m.key}
                style={[styles.moodItem, today_log?.mood === m.key && styles.moodItemActive]}
                onPress={async () => {
                  await onUpdateLog({
                    date: today_log?.date || new Date().toISOString().split('T')[0],
                    hydration_count: today_log?.hydration_count || 0,
                    mood: m.key,
                    symptoms: today_log?.symptoms || '',
                    pad_packed: today_log?.pad_packed || false,
                    logged_foods: today_log?.logged_foods || '',
                    logged_exercises: today_log?.logged_exercises || ''
                  });
                }}
              >
                <Text style={styles.moodEmoji}>{m.emoji}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.widgetFooter}>
            {today_log?.mood ? `Feeling ${today_log.mood}` : 'Tap emoji to log mood'}
          </Text>
        </View>

        {/* Smart Pad packing */}
        <View style={styles.widgetCard}>
          <View style={styles.widgetHeader}>
            <CheckSquare size={16} color="#E17FA0" />
            <Text style={styles.widgetTitle}>Carry Pads?</Text>
          </View>
          <View style={styles.padSwitchContainer}>
            <Text style={styles.padSwitchLabel}>
              {today_log?.pad_packed ? 'Pads in bag ✅' : 'Sanitary pads packed?'}
            </Text>
            <TouchableOpacity
              style={[styles.padBtn, today_log?.pad_packed && styles.padBtnActive]}
              onPress={async () => {
                await onUpdateLog({
                  date: today_log?.date || new Date().toISOString().split('T')[0],
                  hydration_count: today_log?.hydration_count || 0,
                  mood: today_log?.mood || null,
                  symptoms: today_log?.symptoms || '',
                  pad_packed: !today_log?.pad_packed,
                  logged_foods: today_log?.logged_foods || '',
                  logged_exercises: today_log?.logged_exercises || ''
                });
              }}
            >
              <Text style={[styles.padBtnText, today_log?.pad_packed && styles.padBtnTextActive]}>
                {today_log?.pad_packed ? 'Undo' : 'Pack'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

      </View>

      {/* Wellness Progress Section */}
      <View style={styles.progressCard}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressTitle}>🏆 Today's Wellness Progress</Text>
          <View style={[styles.pctBadge, { backgroundColor: phase.accentColor }]}>
            <Text style={styles.pctBadgeText}>{totalCompletion}% Done</Text>
          </View>
        </View>

        {/* Outer Bar */}
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBarFill, { width: `${totalCompletion}%`, backgroundColor: phase.accentColor }]} />
        </View>

        <Text style={styles.progressHint}>💡 <Text style={{fontStyle: 'italic'}}>{progressMessage}</Text></Text>

        {/* 3-column breakdown */}
        <View style={styles.breakdownGrid}>
          {/* Hydration Card */}
          <View style={styles.breakdownCard}>
            <Text style={styles.breakdownTitle}>💧 Hydration</Text>
            <Text style={styles.breakdownPct}>{hydrationPct}%</Text>
            <View style={styles.breakdownBarBg}>
              <View style={[styles.breakdownBarFill, { width: `${hydrationPct}%`, backgroundColor: '#38bdf8' }]} />
            </View>
            <Text style={styles.breakdownInfo}>{waterGlasses}/8 gl</Text>
          </View>

          {/* Nutrition Card */}
          <View style={styles.breakdownCard}>
            <Text style={styles.breakdownTitle}>🥗 Nutrition</Text>
            <Text style={styles.breakdownPct}>{nutritionPct}%</Text>
            <View style={styles.breakdownBarBg}>
              <View style={[styles.breakdownBarFill, { width: `${nutritionPct}%`, backgroundColor: '#10b981' }]} />
            </View>
            <Text style={styles.breakdownInfo}>{loggedFoodsList.length}/3 foods</Text>
          </View>

          {/* Movement Card */}
          <View style={styles.breakdownCard}>
            <Text style={styles.breakdownTitle}>🏃 Movement</Text>
            <Text style={styles.breakdownPct}>{movementPct}%</Text>
            <View style={styles.breakdownBarBg}>
              <View style={[styles.breakdownBarFill, { width: `${movementPct}%`, backgroundColor: '#6366f1' }]} />
            </View>
            <Text style={styles.breakdownInfo}>{loggedExercisesList.length}/1 act</Text>
          </View>
        </View>
      </View>

      {/* Target Sections */}
      <View style={styles.targetsContainer}>
        
        {/* Hydration Target card */}
        <View style={styles.targetCard}>
          <View style={styles.targetHeader}>
            <View style={styles.targetIconBg}>
              <Droplet size={18} color="#0284c7" />
            </View>
            <View style={{flex: 1}}>
              <Text style={styles.targetHeading}>Daily Hydration Target</Text>
              <Text style={styles.targetBoldText}>{phase.waterGoal}</Text>
            </View>
            <View style={styles.targetBadge}>
              <Text style={styles.targetBadgeText}>{waterGlasses} glasses</Text>
            </View>
          </View>
          
          <Text style={styles.targetDescription}>{phase.waterTip}</Text>

          {/* Interactive droplet row */}
          <View style={styles.interactiveDroplets}>
            {Array.from({ length: 8 }).map((_, idx) => {
              const dropletNum = idx + 1;
              const isFilled = waterGlasses >= dropletNum;
              return (
                <TouchableOpacity
                  key={idx}
                  style={styles.dropletItem}
                  onPress={async () => {
                    await onUpdateLog({
                      date: today_log?.date || new Date().toISOString().split('T')[0],
                      hydration_count: dropletNum,
                      mood: today_log?.mood || null,
                      symptoms: today_log?.symptoms || '',
                      pad_packed: today_log?.pad_packed || false,
                      logged_foods: today_log?.logged_foods || '',
                      logged_exercises: today_log?.logged_exercises || ''
                    });
                  }}
                >
                  <Droplet 
                    size={18} 
                    color={isFilled ? "#0284c7" : "#cbd5e1"} 
                    fill={isFilled ? "#38bdf8" : "transparent"} 
                  />
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={styles.logWaterBtn}
            onPress={async () => {
              await onUpdateLog({
                date: today_log?.date || new Date().toISOString().split('T')[0],
                hydration_count: waterGlasses + 1,
                mood: today_log?.mood || null,
                symptoms: today_log?.symptoms || '',
                pad_packed: today_log?.pad_packed || false,
                logged_foods: today_log?.logged_foods || '',
                logged_exercises: today_log?.logged_exercises || ''
              });
            }}
          >
            <Text style={styles.logWaterBtnText}>+ Log 1 Glass</Text>
          </TouchableOpacity>
        </View>

        {/* Nutrition Card */}
        <View style={styles.targetCard}>
          <View style={styles.targetHeader}>
            <View style={styles.targetIconBg}>
              <Salad size={18} color="#059669" />
            </View>
            <View style={{flex: 1}}>
              <Text style={styles.targetHeading}>Recommended Foods</Text>
              <Text style={styles.targetBoldText}>{nutritionStatus}</Text>
            </View>
            <View style={styles.targetBadge}>
              <Text style={styles.targetBadgeText}>{loggedFoodsList.length}/3 logged</Text>
            </View>
          </View>

          <Text style={styles.targetDescription}>Focus on: {phase.focus}</Text>
          
          {/* Foods list */}
          <View style={styles.loggedList}>
            {phase.foods.map((food, idx) => {
              const isLogged = loggedFoodsList.includes(food);
              return (
                <TouchableOpacity
                  key={idx}
                  style={[styles.listItem, isLogged && styles.listItemActive]}
                  onPress={() => toggleLoggedFood(food)}
                >
                  <Text style={[styles.listItemText, isLogged && styles.listItemTextActive]}>
                    {isLogged ? '✓ ' : '+ '} {food}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Suggested Movement */}
        <View style={styles.targetCard}>
          <View style={styles.targetHeader}>
            <View style={styles.targetIconBg}>
              <Dumbbell size={18} color="#4f46e5" />
            </View>
            <View style={{flex: 1}}>
              <Text style={styles.targetHeading}>Suggested Movement</Text>
              <Text style={styles.targetBoldText}>{movementStatus}</Text>
            </View>
            <View style={styles.targetBadge}>
              <Text style={styles.targetBadgeText}>{loggedExercisesList.length}/1 logged</Text>
            </View>
          </View>

          <Text style={styles.targetDescription}>Energy: {phase.energy}</Text>

          {/* Exercise list */}
          <View style={styles.loggedList}>
            {phase.exercise.split(',').map((ex, idx) => {
              const cleanEx = ex.trim();
              const isLogged = loggedExercisesList.includes(cleanEx);
              return (
                <TouchableOpacity
                  key={idx}
                  style={[styles.listItem, isLogged && styles.listItemActiveExercise]}
                  onPress={() => toggleLoggedExercise(cleanEx)}
                >
                  <Text style={[styles.listItemText, isLogged && styles.listItemTextActive]}>
                    {isLogged ? '✓ ' : '+ '} {cleanEx}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Limit recommendations */}
        <View style={styles.targetCard}>
          <View style={[styles.targetHeader, {borderBottomWidth: 0}]}>
            <View style={[styles.targetIconBg, {backgroundColor: '#fef2f2'}]}>
              <Ban size={18} color="#dc2626" />
            </View>
            <View style={{flex: 1}}>
              <Text style={styles.targetHeading}>Limit Recommended</Text>
              <Text style={styles.targetDescription}>Avoid inflammatory triggers this phase:</Text>
            </View>
          </View>
          <View style={styles.avoidList}>
            {phase.avoidFoods.map((avoid, idx) => (
              <View key={idx} style={styles.avoidItem}>
                <Text style={styles.avoidText}>• {avoid}</Text>
              </View>
            ))}
          </View>
        </View>

      </View>

      {/* Check-In Modal Dialog */}
      <Modal
        visible={showCheckIn}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCheckIn(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Daily Check-In</Text>
              <TouchableOpacity onPress={() => setShowCheckIn(false)}>
                <X size={20} color="#6b7280" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalBody}>
              
              {/* Q1: Pad packed */}
              <View style={styles.modalQuestion}>
                <Text style={styles.questionLabel}>Q1. Did you pack sanitary pads today?</Text>
                <View style={styles.modalChoices}>
                  <TouchableOpacity
                    style={[styles.modalChoiceBtn, checkInPadPacked && styles.modalChoiceBtnActive]}
                    onPress={() => setCheckInPadPacked(true)}
                  >
                    <Text style={[styles.modalChoiceText, checkInPadPacked && styles.modalChoiceTextActive]}>Yes</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalChoiceBtn, !checkInPadPacked && styles.modalChoiceBtnActive]}
                    onPress={() => setCheckInPadPacked(false)}
                  >
                    <Text style={[styles.modalChoiceText, !checkInPadPacked && styles.modalChoiceTextActive]}>No</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Q2: Hydration Stepper */}
              <View style={styles.modalQuestion}>
                <Text style={styles.questionLabel}>Q2. Water Intake today</Text>
                <View style={styles.stepperContainer}>
                  <TouchableOpacity 
                    style={styles.stepperBtn}
                    onPress={() => setCheckInGlasses(Math.max(0, checkInGlasses - 1))}
                  >
                    <Text style={styles.stepperText}>-</Text>
                  </TouchableOpacity>
                  <Text style={styles.stepperValue}>{checkInGlasses} / 8 glasses</Text>
                  <TouchableOpacity 
                    style={styles.stepperBtn}
                    onPress={() => setCheckInGlasses(checkInGlasses + 1)}
                  >
                    <Text style={styles.stepperText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Q3: Mood */}
              <View style={styles.modalQuestion}>
                <Text style={styles.questionLabel}>Q3. How do you feel?</Text>
                <View style={styles.moodGrid}>
                  {MOODS.map((m) => (
                    <TouchableOpacity
                      key={m.key}
                      style={[styles.moodItem, checkInMood === m.key && styles.moodItemActive]}
                      onPress={() => setCheckInMood(m.key)}
                    >
                      <Text style={styles.moodEmoji}>{m.emoji}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Q4: Symptoms */}
              <View style={styles.modalQuestion}>
                <Text style={styles.questionLabel}>Q4. Any symptoms today?</Text>
                <View style={styles.symptomsGrid}>
                  {SYMPTOMS_LIST.map((sym) => {
                    const isChecked = checkInSymptoms.includes(sym);
                    return (
                      <TouchableOpacity
                        key={sym}
                        style={[styles.symptomBadge, isChecked && styles.symptomBadgeActive]}
                        onPress={() => toggleSymptom(sym)}
                      >
                        <Text style={[styles.symptomBadgeText, isChecked && styles.symptomBadgeTextActive]}>
                          {sym}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

            </ScrollView>

            <TouchableOpacity
              style={styles.finishBtn}
              onPress={handleSaveCheckIn}
            >
              <Text style={styles.finishBtnText}>Finish Check-in</Text>
            </TouchableOpacity>

          </View>
        </View>
      </Modal>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#FFF3F7',
    paddingBottom: 40,
  },
  padAlert: {
    backgroundColor: '#FFF3F7',
    borderColor: '#FBDCE9',
    borderWidth: 2,
    borderRadius: 24,
    padding: 16,
    marginBottom: 16,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  alertTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#6B3F5E',
  },
  alertText: {
    fontSize: 12,
    color: '#7A3E63',
    lineHeight: 16,
    marginBottom: 12,
  },
  alertActions: {
    flexDirection: 'row',
    gap: 12,
  },
  alertBtnConfirm: {
    backgroundColor: '#E17FA0',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  alertBtnConfirmText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '800',
  },
  alertBtnDismiss: {
    borderWidth: 1,
    borderColor: '#FBDCE9',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  alertBtnDismissText: {
    color: '#7A3E63',
    fontSize: 11,
    fontWeight: '700',
  },
  heroCard: {
    backgroundColor: '#ffffff',
    borderRadius: 32,
    borderWidth: 1,
    borderColor: '#FBDCE9',
    padding: 20,
    marginBottom: 16,
    shadowColor: '#E17FA0',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  heroLayout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    flexWrap: 'wrap',
  },
  circleContainer: {
    position: 'relative',
    width: 160,
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  circleLabelContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%',
    padding: 10,
  },
  circleTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#6B3F5E',
  },
  circleSubtitle: {
    fontSize: 9,
    color: '#C7548A',
    fontWeight: '700',
    marginTop: 2,
    textTransform: 'uppercase',
  },
  circleSmallText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#A94A72',
    textTransform: 'uppercase',
  },
  circleBigText: {
    fontSize: 32,
    fontWeight: '900',
    color: '#6B3F5E',
    marginVertical: 2,
  },
  phaseInfo: {
    flex: 1,
    minWidth: 160,
  },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 99,
    paddingVertical: 4,
    paddingHorizontal: 10,
    marginBottom: 8,
  },
  badgeText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '800',
  },
  phaseTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#6B3F5E',
    lineHeight: 22,
    marginBottom: 16,
  },
  checkInBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E17FA0',
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 16,
    gap: 6,
    alignSelf: 'stretch',
  },
  checkInBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
  },
  widgetsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  widgetCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#FBDCE9',
    padding: 14,
    justifyContent: 'space-between',
  },
  widgetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  widgetTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#6B3F5E',
  },
  moodsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginVertical: 6,
  },
  moodItem: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF3F7',
  },
  moodItemActive: {
    borderColor: '#E17FA0',
    backgroundColor: '#FBDCE9',
  },
  moodEmoji: {
    fontSize: 18,
  },
  widgetFooter: {
    fontSize: 10,
    fontStyle: 'italic',
    color: '#7A3E63',
    marginTop: 4,
  },
  padSwitchContainer: {
    flexDirection: 'column',
    gap: 8,
    marginVertical: 4,
  },
  padSwitchLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#7A3E63',
  },
  padBtn: {
    backgroundColor: '#E17FA0',
    borderRadius: 10,
    paddingVertical: 6,
    alignItems: 'center',
  },
  padBtnActive: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#FBDCE9',
  },
  padBtnText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '800',
  },
  padBtnTextActive: {
    color: '#C7548A',
  },
  progressCard: {
    backgroundColor: '#ffffff',
    borderRadius: 32,
    borderWidth: 1.5,
    borderColor: '#FBDCE9',
    padding: 20,
    marginBottom: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#6B3F5E',
  },
  pctBadge: {
    borderRadius: 99,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  pctBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
  },
  progressBarBg: {
    height: 10,
    backgroundColor: '#FFF3F7',
    borderRadius: 99,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#FBDCE9',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 99,
  },
  progressHint: {
    fontSize: 11,
    color: '#7A3E63',
    marginBottom: 16,
  },
  breakdownGrid: {
    flexDirection: 'row',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#FFF3F7',
    paddingTop: 12,
  },
  breakdownCard: {
    flex: 1,
    backgroundColor: '#FFF3F7',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FBDCE9',
    padding: 8,
    justifyContent: 'space-between',
  },
  breakdownTitle: {
    fontSize: 9,
    fontWeight: '800',
    color: '#6B3F5E',
  },
  breakdownPct: {
    fontSize: 12,
    fontWeight: '800',
    color: '#6B3F5E',
    marginVertical: 4,
  },
  breakdownBarBg: {
    height: 4,
    backgroundColor: '#ffffff',
    borderRadius: 99,
    overflow: 'hidden',
    marginBottom: 4,
  },
  breakdownBarFill: {
    height: '100%',
  },
  breakdownInfo: {
    fontSize: 8,
    fontWeight: '700',
    color: '#A94A72',
  },
  targetsContainer: {
    gap: 16,
  },
  targetCard: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#FBDCE9',
    padding: 16,
  },
  targetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#FFF3F7',
    paddingBottom: 10,
    marginBottom: 10,
  },
  targetIconBg: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#f0f9ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  targetHeading: {
    fontSize: 10,
    fontWeight: '700',
    color: '#7A3E63',
    textTransform: 'uppercase',
  },
  targetBoldText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#6B3F5E',
  },
  targetBadge: {
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  targetBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
  },
  targetDescription: {
    fontSize: 12,
    color: '#7A3E63',
    lineHeight: 16,
    marginBottom: 10,
  },
  interactiveDroplets: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#FFF3F7',
    borderWidth: 1,
    borderColor: '#FBDCE9',
    borderRadius: 16,
    padding: 10,
    marginVertical: 8,
  },
  dropletItem: {
    padding: 2,
  },
  logWaterBtn: {
    backgroundColor: '#e0f2fe',
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  logWaterBtnText: {
    color: '#0369a1',
    fontSize: 11,
    fontWeight: '800',
  },
  loggedList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  listItem: {
    backgroundColor: '#FFF3F7',
    borderWidth: 1,
    borderColor: '#FBDCE9',
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  listItemActive: {
    backgroundColor: '#10b981',
    borderColor: '#10b981',
  },
  listItemActiveExercise: {
    backgroundColor: '#6366f1',
    borderColor: '#6366f1',
  },
  listItemText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B3F5E',
  },
  listItemTextActive: {
    color: '#fff',
  },
  avoidList: {
    gap: 6,
  },
  avoidItem: {
    paddingLeft: 4,
  },
  avoidText: {
    fontSize: 12,
    color: '#C53030',
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 32,
    borderWidth: 1,
    borderColor: '#FBDCE9',
    maxHeight: '80%',
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#FFF3F7',
    paddingBottom: 12,
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#6B3F5E',
  },
  modalBody: {
    flexGrow: 1,
  },
  modalQuestion: {
    marginBottom: 20,
  },
  questionLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#6B3F5E',
    marginBottom: 10,
  },
  modalChoices: {
    flexDirection: 'row',
    gap: 12,
  },
  modalChoiceBtn: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#FBDCE9',
    borderRadius: 14,
    paddingVertical: 10,
    alignItems: 'center',
  },
  modalChoiceBtnActive: {
    backgroundColor: '#E17FA0',
    borderColor: '#E17FA0',
  },
  modalChoiceText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#A94A72',
  },
  modalChoiceTextActive: {
    color: '#fff',
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF3F7',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FBDCE9',
    padding: 4,
  },
  stepperBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#E17FA0',
  },
  stepperValue: {
    fontSize: 13,
    fontWeight: '800',
    color: '#6B3F5E',
  },
  moodGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  symptomsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  symptomBadge: {
    backgroundColor: '#FFF3F7',
    borderWidth: 1,
    borderColor: '#FBDCE9',
    borderRadius: 99,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  symptomBadgeActive: {
    backgroundColor: '#E17FA0',
    borderColor: '#E17FA0',
  },
  symptomBadgeText: {
    fontSize: 11,
    color: '#7A3E63',
    fontWeight: '700',
  },
  symptomBadgeTextActive: {
    color: '#fff',
  },
  finishBtn: {
    backgroundColor: '#E17FA0',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  finishBtnText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '800',
  },
});
