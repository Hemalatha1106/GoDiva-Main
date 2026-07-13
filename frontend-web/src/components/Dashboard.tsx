import { useState } from 'react';
import { 
  Droplet, Flower2, Heart, Plus, Check, 
  Sparkles, Salad, Dumbbell, Calendar, 
  X, CheckSquare, AlertCircle, Lightbulb, Ban
} from 'lucide-react';
import { DashboardState, DailyLog } from '../types';

interface DashboardProps {
  state: DashboardState;
  onUpdateLog: (log: Omit<DailyLog, 'id' | 'user_id'>) => Promise<void>;
  onLogPeriodStart: () => Promise<void>;
}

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
    color: 'from-[#E17FA0] to-[#F7A4C0]',
    accentColor: '#E17FA0',
    bgColor: '#FFF3F7',
    textColor: 'text-[#C7548A]',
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
    color: 'from-[#C79EE8] to-[#DEC6F4]',
    accentColor: '#C79EE8',
    bgColor: '#F0E6FB',
    textColor: 'text-[#8A58B9]',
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
    color: 'from-[#FFB594] to-[#FFD5C2]',
    accentColor: '#FFB594',
    bgColor: '#FFF5F0',
    textColor: 'text-[#C7673C]',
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
    color: 'from-[#7F77DD] to-[#A49FFA]',
    accentColor: '#7F77DD',
    bgColor: '#F3F2FD',
    textColor: 'text-[#534AB7]',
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
    color: 'from-[#4FA98C] to-[#78C9AF]',
    accentColor: '#4FA98C',
    bgColor: '#E1F5EE',
    textColor: 'text-[#2E5F51]',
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


export default function Dashboard({ state, onUpdateLog, onLogPeriodStart }: DashboardProps) {
  const { profile, current_phase, phase_days_remaining, days_until_next_period, next_period_prediction, daily_check_in_complete, today_log } = state;
  
  const [showCheckIn, setShowCheckIn] = useState(false);
  
  // Check-in temporary state
  const [checkInMood, setCheckInMood] = useState<string>('');
  const [checkInGlasses, setCheckInGlasses] = useState<number>(0);
  const [checkInSymptoms, setCheckInSymptoms] = useState<string[]>([]);
  const [checkInPadPacked, setCheckInPadPacked] = useState<boolean>(false);
  const [reminderDismissed, setReminderDismissed] = useState<boolean>(false);

  if (!profile) return null;

  const phase = current_phase ? PHASE_DETAILS[current_phase] : PHASE_DETAILS.menstrual;
  const isPCOSMode = profile.profile_type === 'irregular';

  // State helpers for logging water, foods, and exercises
  const loggedFoodsList = today_log?.logged_foods ? today_log.logged_foods.split(',').filter(Boolean) : [];
  const loggedExercisesList = today_log?.logged_exercises ? today_log.logged_exercises.split(',').filter(Boolean) : [];

  // Completion score and level calculation (encouragement feature)
  const waterGlasses = today_log?.hydration_count || 0;
  const waterScore = Math.min(40, (waterGlasses / 8) * 40);
  const foodScore = Math.min(30, loggedFoodsList.length * 15); // 15% per food item, max 30%
  const exerciseScore = Math.min(30, loggedExercisesList.length * 30); // 30% for completing exercise, max 30%
  const totalCompletion = Math.round(waterScore + foodScore + exerciseScore);

  let progressMessage = "Let's start today's wellness journey!";
  if (totalCompletion > 0 && totalCompletion <= 30) {
    progressMessage = "Great start! Every little step counts towards your wellness today. 🌱";
  } else if (totalCompletion > 30 && totalCompletion <= 69) {
    progressMessage = "You're doing fantastic! Over halfway there. Keep going! ⚡";
  } else if (totalCompletion > 69 && totalCompletion < 100) {
    progressMessage = "Almost there! You've taken excellent care of yourself today. ✨";
  } else if (totalCompletion >= 100) {
    progressMessage = "100% Completed! 🎉 Outstanding job nurturing your body today!";
  }

  // Individual completion levels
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

  // Open check-in modal and seed current details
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

  // Smart Pad Reminder Alert States:
  // - Show notification if it's 5 days before expected period (days_until_next_period <= 5)
  // - Show notification if today_log has pad_packed = false and not dismissed
  const showPadReminderAlert = 
    !isPCOSMode && 
    days_until_next_period !== null && 
    days_until_next_period > 0 && 
    days_until_next_period <= 5 && 
    !today_log?.pad_packed && 
    !reminderDismissed;

  return (
    <div className="space-y-6 pb-12">
      {/* Smart Pad Alert Notification */}
      {showPadReminderAlert && (
        <div className="bg-brand-50 border-2 border-brand-200 rounded-3xl p-5 flex items-start gap-4 shadow-md animate-bounce-slow">
          <div className="p-2.5 bg-brand-100 rounded-2xl text-brand-600">
            <AlertCircle size={20} />
          </div>
          <div className="flex-1">
            <h4 className="heading-font font-bold text-brand-900 text-sm">Upcoming Cycle Alert</h4>
            <p className="text-xs text-brand-700 mt-1 leading-relaxed">
              Your period is expected in <span className="font-bold text-brand-600">{days_until_next_period} days</span>. 
              Don't forget to pack your sanitary pads today!
            </p>
            <div className="flex gap-3 mt-3.5">
              <button 
                onClick={async () => {
                  if (today_log) {
                    await onUpdateLog({
                      ...today_log,
                      pad_packed: true
                    });
                  }
                }}
                className="bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs py-2 px-4 rounded-xl transition-all cursor-pointer"
              >
                Yes, I packed them
              </button>
              <button 
                onClick={() => setReminderDismissed(true)}
                className="border border-brand-200 text-brand-700 hover:bg-white font-semibold text-xs py-2 px-3 rounded-xl transition-all cursor-pointer"
              >
                Remind me later
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Wheel Hero Row */}
      <div className={`rounded-[32px] p-6 text-brand-900 border border-brand-100 relative overflow-hidden bg-white/70 shadow-lg`}>
        {/* Absolute Background Accent Ring */}
        <div className="absolute top-10 right-10 opacity-10">
          <Flower2 size={240} className="text-brand-500 animate-spin-slow" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Circular Wheel Gauge */}
          <div className="md:col-span-4 flex justify-center">
            <div className="relative w-44 h-44 flex items-center justify-center bg-white rounded-full shadow-inner border border-brand-50">
              {/* Animated Progress Ring SVG */}
              <svg className="absolute w-full h-full -rotate-90">
                <circle
                  cx="88" cy="88" r="76"
                  stroke="#FFF3F7"
                  strokeWidth="8"
                  fill="transparent"
                />
                <circle
                  cx="88" cy="88" r="76"
                  stroke={phase.accentColor}
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray="477"
                  strokeDashoffset={
                    isPCOSMode 
                      ? 0 // Full circle in PCOS
                      : 477 - (477 * Math.max(0, days_until_next_period || 0)) / profile.average_cycle_length
                  }
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-out"
                />
              </svg>

              {/* Central Text Display */}
              <div className="text-center z-10 px-4">
                {isPCOSMode ? (
                  <>
                    <Flower2 className="mx-auto text-brand-500 mb-1" size={24} />
                    <div className="heading-font text-xl font-bold text-brand-900 leading-none">Irregular</div>
                    <div className="text-[10px] text-brand-600 font-bold uppercase mt-1">PCOS Profile</div>
                  </>
                ) : (
                  <>
                    <div className="text-xs text-brand-600 font-bold uppercase tracking-wider">Expected in</div>
                    <div className="heading-font text-3xl font-extrabold text-brand-900 my-0.5 leading-none">
                      {days_until_next_period === 0 ? 'Today' : `${days_until_next_period}d`}
                    </div>
                    <div className="text-[10px] text-brand-600 font-semibold leading-tight">
                      {next_period_prediction ? `on ${next_period_prediction}` : 'Menstruating'}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Phase Information Banner */}
          <div className="md:col-span-8 space-y-3.5 text-center md:text-left">
            <div>
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold text-white bg-gradient-to-r ${phase.color}`}>
                {phase.label.toUpperCase()}
              </span>
              {!isPCOSMode && phase_days_remaining !== null && (
                <span className="text-xs text-brand-600 font-bold ml-2">
                  {phase_days_remaining} {phase_days_remaining === 1 ? 'day' : 'days'} left
                </span>
              )}
            </div>

            <h3 className="heading-font text-2xl font-bold text-brand-900">
              {isPCOSMode 
                ? 'Your cycles are set to irregular mode.' 
                : days_until_next_period === 0 
                ? "Your period is expected today."
                : `Next cycle starts in ${days_until_next_period} days.`
              }
            </h3>
            
            <p className="text-sm text-brand-700 leading-relaxed max-w-md">
              {isPCOSMode 
                ? 'Focus on stress management, clean anti-inflammatory nutrition, and lightweight exercise tailored to irregular symptom logs.'
                : `Your body is currently in the ${current_phase} phase. Your nutrient requirements, hormonal levels, and energy states fluctuate to accommodate.`
              }
            </p>

            <div className="flex flex-wrap gap-3 justify-center md:justify-start pt-2">
              <button 
                onClick={handleOpenCheckIn}
                className="bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs py-3 px-5 rounded-2xl shadow-md shadow-brand-500/10 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                {daily_check_in_complete ? <CheckSquare size={14} /> : <Plus size={14} />}
                {daily_check_in_complete ? 'Edit Daily Check-in' : 'Start Daily Check-in'}
              </button>

              {isPCOSMode && (
                <button
                  onClick={onLogPeriodStart}
                  className="bg-brand-100 hover:bg-brand-200 text-brand-800 font-bold text-xs py-3 px-5 rounded-2xl transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Calendar size={14} /> Log Period Start
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Grid Features */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Mood Widget */}
        <div className="card-glass rounded-3xl p-6 flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-4">
            <span className="p-2 bg-brand-50 rounded-xl text-brand-500">
              <Heart size={18} fill="#F6C4DA" />
            </span>
            <span className="heading-font font-bold text-brand-900 text-base">Your Mood Today</span>
          </div>

          <div className="grid grid-cols-6 gap-2 my-2">
            {MOODS.map((m) => (
              <button
                key={m.key}
                onClick={async () => {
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
                className={`flex flex-col items-center justify-center p-2 rounded-2xl transition-all border cursor-pointer ${
                  today_log?.mood === m.key
                    ? 'bg-brand-100 border-brand-500 scale-105'
                    : 'bg-brand-50/20 border-transparent hover:bg-brand-50/50'
                }`}
                title={m.label}
              >
                <span className="text-2xl">{m.emoji}</span>
                <span className="text-[10px] font-bold text-brand-800 mt-1 block max-md:hidden">
                  {m.label}
                </span>
              </button>
            ))}
          </div>

          <p className="text-xs text-brand-600 mt-2 font-semibold italic">
            {today_log?.mood 
              ? `You are feeling ${today_log.mood} today. Logging mood tracks menstrual trend curves.`
              : 'Select your mood to log today\'s wellness state.'
            }
          </p>
        </div>

        {/* Smart Pad packing checkbox widget */}
        <div className="card-glass rounded-3xl p-6 flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-4">
            <span className="p-2 bg-pink-50 rounded-xl text-pink-500">
              <CheckSquare size={18} />
            </span>
            <span className="heading-font font-bold text-brand-900 text-base">Smart Pad Reminder</span>
          </div>

          <div className="flex items-center justify-between bg-brand-50/30 border border-brand-100 rounded-2xl p-4">
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                today_log?.pad_packed ? 'bg-emerald-100 text-emerald-800' : 'bg-brand-50 text-brand-600'
              }`}>
                {today_log?.pad_packed ? <Check size={16} strokeWidth={3} /> : <Sparkles size={16} />}
              </div>
              <span className="text-xs font-bold text-brand-800">
                {today_log?.pad_packed ? 'Pads packed in bag' : 'Did you carry your pads today?'}
              </span>
            </div>

            <button
              onClick={async () => {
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
              className={`font-bold text-xs py-2 px-4 rounded-xl border transition-all cursor-pointer ${
                today_log?.pad_packed 
                  ? 'border-brand-200 text-brand-700 bg-white hover:bg-brand-50' 
                  : 'bg-brand-500 hover:bg-brand-600 text-white border-transparent shadow-sm'
              }`}
            >
              {today_log?.pad_packed ? 'Undo' : 'Yes, packed'}
            </button>
          </div>

          <p className="text-[10px] text-brand-600 mt-3 leading-snug">
            GoDiva alerts packing checklist reminders each morning prior to period cycles to prevent surprise leakage.
          </p>
        </div>

        {/* Today's Wellness Card */}
        <div className="card-glass rounded-[32px] p-6 md:col-span-2 space-y-6 border border-brand-100 shadow-md">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-brand-50 pb-4">
            <div className="flex items-center gap-3">
              <span className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${phase.color} text-white flex items-center justify-center text-2xl shadow-sm animate-pulse-slow`}>
                {phase.emoji}
              </span>
              <div>
                <h4 className="heading-font font-bold text-brand-900 text-lg">Today's Wellness Companion</h4>
                <p className="text-xs text-brand-650 font-medium">Personalized daily guidance for your current cycle state</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold text-white bg-gradient-to-r ${phase.color}`}>
                {phase.label}
              </span>
            </div>
          </div>

          {/* Progress Tracker Widget */}
          <div className="bg-brand-50/10 rounded-2xl p-4.5 border border-brand-50/20 space-y-2">
            <div className="flex justify-between items-center text-xs font-bold">
              <span className="text-brand-850 flex items-center gap-1.5">
                🏆 Today's Wellness Progress
              </span>
              <span className={`px-3 py-0.5 rounded-full text-xs font-extrabold text-white bg-gradient-to-r ${phase.color} shadow-sm animate-pulse-slow`}>
                {totalCompletion}% Completed
              </span>
            </div>
            
            <div className="w-full h-3 bg-brand-50 rounded-full overflow-hidden border border-brand-100/50 shadow-inner">
              <div 
                className={`h-full bg-gradient-to-r ${phase.color} transition-all duration-700 ease-out`}
                style={{ width: `${totalCompletion}%` }}
              />
            </div>
            
            <p className="text-xs font-bold text-brand-700 leading-normal mt-1.5 flex items-center gap-1.5">
              <span>💡</span>
              <span className="italic">{progressMessage}</span>
            </p>

            {/* Break down of completion levels */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 pt-4 border-t border-brand-100/35">
              {/* Hydration Card */}
              <div className="bg-white/50 border border-brand-100/40 rounded-xl p-3 space-y-1.5 flex flex-col justify-between shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold text-brand-900 uppercase tracking-wider flex items-center gap-1">
                    💧 Hydration
                  </span>
                  <span className="text-[10px] font-extrabold text-sky-700 bg-sky-50 px-1.5 py-0.5 rounded">
                    {hydrationPct}%
                  </span>
                </div>
                <div>
                  <div className="w-full h-2 bg-brand-50 rounded-full overflow-hidden border border-brand-100/30 shadow-inner">
                    <div className="h-full bg-sky-400 transition-all duration-500" style={{ width: `${hydrationPct}%` }} />
                  </div>
                  <div className="flex justify-between items-center text-[9px] font-bold text-brand-650 mt-1">
                    <span>{waterGlasses}/8 glasses</span>
                    <span>{hydrationStatus}</span>
                  </div>
                </div>
              </div>

              {/* Nutrition Card */}
              <div className="bg-white/50 border border-brand-100/40 rounded-xl p-3 space-y-1.5 flex flex-col justify-between shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold text-brand-900 uppercase tracking-wider flex items-center gap-1">
                    🥗 Nutrition
                  </span>
                  <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                    {nutritionPct}%
                  </span>
                </div>
                <div>
                  <div className="w-full h-2 bg-brand-50 rounded-full overflow-hidden border border-brand-100/30 shadow-inner">
                    <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${nutritionPct}%` }} />
                  </div>
                  <div className="flex justify-between items-center text-[9px] font-bold text-brand-650 mt-1">
                    <span>{loggedFoodsList.length}/3 foods</span>
                    <span>{nutritionStatus}</span>
                  </div>
                </div>
              </div>

              {/* Suggested Movements Card */}
              <div className="bg-white/50 border border-brand-100/40 rounded-xl p-3 space-y-1.5 flex flex-col justify-between shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold text-brand-900 uppercase tracking-wider flex items-center gap-1">
                    🏃 Movement
                  </span>
                  <span className="text-[10px] font-extrabold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded">
                    {movementPct}%
                  </span>
                </div>
                <div>
                  <div className="w-full h-2 bg-brand-50 rounded-full overflow-hidden border border-brand-100/30 shadow-inner">
                    <div className="h-full bg-indigo-500 transition-all duration-500" style={{ width: `${movementPct}%` }} />
                  </div>
                  <div className="flex justify-between items-center text-[9px] font-bold text-brand-650 mt-1">
                    <span>{loggedExercisesList.length}/1 active</span>
                    <span>{movementStatus}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Core Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Column: Water, Focus & Tip */}
            <div className="space-y-5">
              {/* Hydration Target */}
              <div className="bg-brand-50/20 rounded-2xl p-4 border border-brand-50/50 flex items-start gap-3.5">
                <span className="p-2.5 bg-sky-50 rounded-xl text-sky-500 mt-0.5">
                  <Droplet size={18} fill="#bae6fd" />
                </span>
                <div className="space-y-0.5 flex-1">
                  <span className="text-[10px] text-brand-600 font-bold uppercase tracking-wider block">Daily Hydration Target</span>
                  <div className="flex justify-between items-center mt-0.5">
                    <div className="heading-font text-base font-bold text-brand-900">{phase.waterGoal}</div>
                    <span className="text-xs font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md">
                      Logged: {today_log?.hydration_count || 0} glasses
                    </span>
                  </div>
                  <p className="text-xs text-brand-700 leading-normal mt-1">{phase.waterTip}</p>
                  
                  {/* Interactive Droplet Grid */}
                  <div className="flex flex-wrap items-center gap-1.5 my-2.5 p-2 bg-brand-50/30 border border-brand-100/40 rounded-xl">
                    {Array.from({ length: 8 }).map((_, idx) => {
                      const dropletNum = idx + 1;
                      const isFilled = waterGlasses >= dropletNum;
                      return (
                        <button
                          key={idx}
                          onClick={async () => {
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
                          className={`p-1.5 rounded-lg transition-all cursor-pointer hover:bg-sky-50 ${
                            isFilled ? 'text-sky-500 scale-110' : 'text-brand-300 hover:text-sky-300'
                          }`}
                          title={`Log ${dropletNum} glasses`}
                        >
                          <Droplet size={16} fill={isFilled ? '#38bdf8' : 'transparent'} />
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-1 mt-1 mb-2.5">
                    <div className="flex justify-between items-center text-[10px] font-bold text-brand-650">
                      <span>Completion: {hydrationPct}%</span>
                      <span>{hydrationStatus}</span>
                    </div>
                    <div className="w-full h-1.5 bg-brand-50 rounded-full overflow-hidden border border-brand-100/30 shadow-inner">
                      <div className="h-full bg-sky-400 transition-all duration-500" style={{ width: `${hydrationPct}%` }} />
                    </div>
                  </div>

                  {/* Quick-log button */}
                  <button 
                    onClick={async () => {
                      const currentCount = today_log?.hydration_count || 0;
                      await onUpdateLog({
                        date: today_log?.date || new Date().toISOString().split('T')[0],
                        hydration_count: currentCount + 1,
                        mood: today_log?.mood || null,
                        symptoms: today_log?.symptoms || '',
                        pad_packed: today_log?.pad_packed || false,
                        logged_foods: today_log?.logged_foods || '',
                        logged_exercises: today_log?.logged_exercises || ''
                      });
                    }}
                    className="mt-1 bg-sky-100 hover:bg-sky-200 text-sky-900 font-bold text-[10px] py-1 px-3 rounded-lg transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <Plus size={10} /> Log 1 Glass
                  </button>
                </div>
              </div>

              {/* Focus Area */}
              <div className="bg-brand-50/20 rounded-2xl p-4 border border-brand-50/50 flex items-start gap-3.5">
                <span className="p-2.5 bg-emerald-50 rounded-xl text-emerald-600 mt-0.5">
                  <Sparkles size={18} />
                </span>
                <div className="space-y-0.5">
                  <span className="text-[10px] text-brand-600 font-bold uppercase tracking-wider">Nutritional Focus</span>
                  <div className="heading-font text-base font-bold text-brand-900">{phase.focus}</div>
                  <p className="text-xs text-brand-700 leading-normal">Optimize hormone balance and combat current symptoms.</p>
                </div>
              </div>

              {/* Wellness Tip */}
              <div className="bg-amber-50/20 rounded-2xl p-4 border border-amber-100/50 flex items-start gap-3.5">
                <span className="p-2.5 bg-amber-50 rounded-xl text-amber-600 mt-0.5">
                  <Lightbulb size={18} />
                </span>
                <div className="space-y-0.5 flex-1">
                  <span className="text-[10px] text-amber-800 font-bold uppercase tracking-wider">Daily Wellness Tip</span>
                  <p className="text-xs text-brand-850 font-medium leading-relaxed mt-0.5">"{phase.wellnessTip}"</p>
                </div>
              </div>
            </div>

            {/* Right Column: Nutrition list, Limit, Exercise */}
            <div className="space-y-5">
              {/* Foods to Eat */}
              <div className="bg-brand-50/10 rounded-2xl p-4 border border-brand-50/30 space-y-3">
                <div className="flex justify-between items-start gap-2 flex-wrap pb-1 border-b border-brand-50/30">
                  <h5 className="text-xs font-bold text-brand-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Salad size={14} className="text-brand-500" /> Recommended Foods (Click to Log)
                  </h5>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                      {nutritionStatus}
                    </span>
                    <span className="text-[10px] font-extrabold text-brand-900">
                      {loggedFoodsList.length}/3 ({nutritionPct}%)
                    </span>
                  </div>
                </div>

                <div className="w-full h-1.5 bg-brand-50 rounded-full overflow-hidden border border-brand-100/30 shadow-inner">
                  <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${nutritionPct}%` }} />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {phase.foods.map((food, idx) => {
                    const isLogged = loggedFoodsList.includes(food);
                    return (
                      <button 
                        key={idx} 
                        onClick={() => toggleLoggedFood(food)}
                        className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition-all cursor-pointer ${
                          isLogged 
                            ? 'bg-emerald-600 text-white border-transparent shadow-sm' 
                            : 'bg-brand-50/60 text-brand-950 border-brand-100/60 hover:bg-brand-100/50'
                        }`}
                      >
                        {isLogged ? <Check size={12} strokeWidth={3} /> : <Plus size={12} />}
                        {food}
                      </button>
                    );
                  })}
                </div>
                {phase.snacks && phase.snacks.length > 0 && (
                  <div className="pt-2.5 border-t border-brand-50/50">
                    <span className="text-[10px] text-brand-650 font-bold uppercase tracking-wider block mb-1.5">Helpful Snacks (Click to Log):</span>
                    <div className="flex flex-wrap gap-1.5">
                      {phase.snacks.map((snack, idx) => {
                        const isLogged = loggedFoodsList.includes(snack);
                        return (
                          <button 
                            key={idx} 
                            onClick={() => toggleLoggedFood(snack)}
                            className={`flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded-lg border transition-all cursor-pointer ${
                              isLogged 
                                ? 'bg-emerald-600 text-white border-transparent shadow-sm' 
                                : 'bg-amber-50/60 text-amber-950 border-amber-100 hover:bg-amber-100/50'
                            }`}
                          >
                            {isLogged ? <Check size={10} strokeWidth={3} /> : <Plus size={10} />}
                            {snack}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Exercise Suggestion */}
              <div className="bg-brand-50/10 rounded-2xl p-4 border border-brand-50/30 space-y-3">
                <div className="flex justify-between items-start gap-2 flex-wrap pb-1 border-b border-brand-50/30">
                  <h5 className="text-xs font-bold text-brand-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Dumbbell size={14} className="text-brand-500" /> Suggested Movement (Click to Log)
                  </h5>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-indigo-800 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100">
                      {movementStatus}
                    </span>
                    <span className="text-[10px] font-extrabold text-brand-900">
                      {loggedExercisesList.length}/1 ({movementPct}%)
                    </span>
                  </div>
                </div>

                <div className="w-full h-1.5 bg-brand-50 rounded-full overflow-hidden border border-brand-100/30 shadow-inner">
                  <div className="h-full bg-indigo-500 transition-all duration-500" style={{ width: `${movementPct}%` }} />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {phase.exercise.split(',').map((ex, idx) => {
                    const cleanEx = ex.trim();
                    const isLogged = loggedExercisesList.includes(cleanEx);
                    return (
                      <button 
                        key={idx} 
                        onClick={() => toggleLoggedExercise(cleanEx)}
                        className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition-all cursor-pointer ${
                          isLogged 
                            ? 'bg-indigo-600 text-white border-transparent shadow-sm' 
                            : 'bg-brand-50/60 text-brand-950 border-brand-100/60 hover:bg-brand-100/50'
                        }`}
                      >
                        {isLogged ? <Check size={12} strokeWidth={3} /> : <Plus size={12} />}
                        {cleanEx}
                      </button>
                    );
                  })}
                </div>
                <div className="text-[10px] text-brand-600 font-bold bg-brand-50/50 py-1 px-2.5 rounded-md inline-block">
                  🔋 {phase.energy}
                </div>
              </div>

              {/* Things to Avoid/Limit */}
              <div className="bg-red-50/25 rounded-2xl p-4 border border-red-100/50 space-y-2">
                <h5 className="text-xs font-bold text-red-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Ban size={14} className="text-red-500" /> Limit Recommended
                </h5>
                <div className="flex flex-wrap gap-1.5">
                  {phase.avoidFoods.map((food, idx) => (
                    <span 
                      key={idx} 
                      className="bg-red-50 text-red-950 border border-red-100 text-xs font-medium px-2 py-1 rounded-lg"
                    >
                      {food}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Check-In Modal Dialog */}
      {showCheckIn && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl border border-brand-100 p-6 space-y-5 relative shadow-2xl">
            <button 
              onClick={() => setShowCheckIn(false)}
              className="absolute top-5 right-5 text-brand-600 hover:text-brand-900 cursor-pointer"
            >
              <X size={20} />
            </button>

            <h3 className="heading-font text-xl font-bold text-brand-900 flex items-center gap-1.5">
              <CheckSquare className="text-brand-500" size={20} /> Daily Check-In
            </h3>
            <p className="text-xs text-brand-700">
              Take 30 seconds each morning to check in. Tracks cycle hydration and symptoms.
            </p>

            <hr className="border-brand-50" />

            {/* Q1: Pad packing */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-brand-800 block">Q1. Did you pack sanitary pads today?</label>
              <div className="flex gap-4">
                <button
                  onClick={() => setCheckInPadPacked(true)}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    checkInPadPacked 
                      ? 'bg-brand-500 text-white border-transparent' 
                      : 'bg-white border-brand-100 hover:bg-brand-50 text-brand-700'
                  }`}
                >
                  Yes, I packed them
                </button>
                <button
                  onClick={() => setCheckInPadPacked(false)}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    !checkInPadPacked 
                      ? 'bg-brand-500 text-white border-transparent' 
                      : 'bg-white border-brand-100 hover:bg-brand-50 text-brand-700'
                  }`}
                >
                  No, remind later
                </button>
              </div>
            </div>

            {/* Q2: Hydration */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-brand-800 block">Q2. Water Intake today</label>
                <span className="text-xs font-bold text-brand-600">{checkInGlasses} / 8 glasses</span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="0"
                  max="12"
                  value={checkInGlasses}
                  onChange={(e) => setCheckInGlasses(parseInt(e.target.value))}
                  className="flex-1 h-2 bg-brand-100 rounded-lg appearance-none cursor-pointer accent-brand-500"
                />
              </div>
            </div>

            {/* Q3: Mood */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-brand-800 block">Q3. How do you feel?</label>
              <div className="grid grid-cols-6 gap-2">
                {MOODS.map((m) => (
                  <button
                    key={m.key}
                    onClick={() => setCheckInMood(m.key)}
                    className={`p-2.5 rounded-xl border text-xl flex items-center justify-center transition-all cursor-pointer ${
                      checkInMood === m.key
                        ? 'bg-brand-100 border-brand-500 scale-105'
                        : 'bg-brand-50/20 border-transparent hover:bg-brand-50/50'
                    }`}
                    title={m.label}
                  >
                    {m.emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* Q4: Symptoms */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-brand-800 block">Q4. Any symptoms today?</label>
              <div className="flex flex-wrap gap-1.5">
                {SYMPTOMS_LIST.map((sym) => (
                  <button
                    key={sym}
                    onClick={() => toggleSymptom(sym)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                      checkInSymptoms.includes(sym)
                        ? 'bg-brand-500 text-white border-transparent'
                        : 'bg-brand-50/50 border-brand-100 hover:border-brand-200 text-brand-800'
                    }`}
                  >
                    {sym}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleSaveCheckIn}
              className="w-full bg-brand-500 hover:bg-brand-600 text-white font-bold py-3.5 px-6 rounded-2xl transition-all shadow-md text-sm cursor-pointer mt-2"
            >
              Finish Check-in
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
