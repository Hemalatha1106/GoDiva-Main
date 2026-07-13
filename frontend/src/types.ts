export interface UserProfile {
  id?: number;
  user_id?: number;
  age: number;
  average_cycle_length: number;
  average_period_length: number;
  last_period_start: string;
  profile_type: 'regular' | 'irregular'; // irregular maps to PCOS / PCOD
}

export interface DailyLog {
  id?: number;
  user_id?: number;
  date: string;
  hydration_count: number;
  mood: string | null;
  symptoms: string; // comma separated list
  pad_packed: boolean;
  logged_foods?: string;
  logged_exercises?: string;
}

export interface PeriodLog {
  id?: number;
  user_id?: number;
  start_date: string;
  end_date: string | null;
  duration?: number;
}

export interface DashboardState {
  has_profile: boolean;
  profile: UserProfile | null;
  current_phase: 'menstrual' | 'follicular' | 'ovulation' | 'luteal' | 'irregular_cycle' | null;
  phase_days_remaining: number | null;
  days_until_next_period: number | null;
  next_period_prediction: string | null;
  daily_check_in_complete: boolean;
  today_log: DailyLog | null;
}

export interface SymptomCount {
  symptom: string;
  count: number;
}

export interface HydrationLogPoint {
  date: string;
  glasses: number;
}

export interface MoodDistributionPoint {
  name: string;
  value: number;
  percentage: number;
}

export interface CycleHistoryPoint {
  id: number;
  start_date: string;
  end_date: string | null;
  duration: number | null;
}

export interface InsightsData {
  average_cycle_length: number;
  average_period_duration: number;
  most_common_symptoms: SymptomCount[];
  hydration_consistency: number;
  hydration_history: HydrationLogPoint[];
  mood_distribution: MoodDistributionPoint[];
  cycle_history: CycleHistoryPoint[];
}

export interface Restroom {
  id: number;
  name: string;
  lat: number;
  lng: number;
  cleanliness_rating: number;
  has_pad_dispenser: boolean;
  has_disposal_bins: boolean;
  is_free: boolean;
  distance: string;
  address: string;
}

export interface NearbyPlace {
  id: string;
  name: string;
  lat: number;
  lng: number;
  category: string;
  rating?: number;
  user_ratings_total?: number;
  distance: string;
  open_now?: boolean;
  address: string;
  phone_number?: string;
  opening_hours?: string[];
}
