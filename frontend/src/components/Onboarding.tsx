import React, { useState } from 'react';
import { 
  StyleSheet, Text, View, TextInput, TouchableOpacity, 
  ActivityIndicator, ScrollView, Platform 
} from 'react-native';
import { User, Clock, Calendar, Heart, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react-native';
import { UserProfile } from '../types';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const [age, setAge] = useState(24);
  const [cycleLength, setCycleLength] = useState(28);
  const [periodLength, setPeriodLength] = useState(5);
  
  // Format today as YYYY-MM-DD
  const getTodayString = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [lastPeriodStart, setLastPeriodStart] = useState(getTodayString());
  const [profileType, setProfileType] = useState<'regular' | 'irregular'>('regular');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const totalSteps = 4;

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      handleSubmit();
    }
  };

  const handlePrev = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const validateDate = (dateStr: string) => {
    const regEx = /^\d{4}-\d{2}-\d{2}$/;
    if(!dateStr.match(regEx)) return false;  // Invalid format
    const d = new Date(dateStr);
    const dNum = d.getTime();
    if(!dNum && dNum !== 0) return false; // NaN value, Invalid date
    return d.toISOString().slice(0,10) === dateStr;
  };

  const handleSubmit = async () => {
    if (step === 3 && !validateDate(lastPeriodStart)) {
      setError('Please enter a valid date in YYYY-MM-DD format.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const profile: UserProfile = {
        age,
        average_cycle_length: cycleLength,
        average_period_length: periodLength,
        last_period_start: lastPeriodStart,
        profile_type: profileType,
      };
      onComplete(profile);
    } catch (err) {
      setError('Error saving profile. Please check parameters.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        
        {/* Step Indicator Progress Bar */}
        <View style={styles.header}>
          <Text style={styles.stepTitle}>STEP {step} OF {totalSteps}</Text>
          <View style={styles.indicatorContainer}>
            {Array.from({ length: totalSteps }).map((_, idx) => (
              <View
                key={idx}
                style={[
                  styles.indicator,
                  idx + 1 === step ? styles.indicatorActive : 
                  idx + 1 < step ? styles.indicatorCompleted : styles.indicatorInactive
                ]}
              />
            ))}
          </View>
        </View>

        {error ? (
          <View style={styles.errorAlert}>
            <Text style={styles.errorText}>⚠️ {error}</Text>
          </View>
        ) : null}

        {/* Step 1: Age */}
        {step === 1 && (
          <View>
            <View style={styles.iconCircle}>
              <User size={24} color="#E17FA0" />
            </View>
            <Text style={styles.title}>Let's get to know you</Text>
            <Text style={styles.subtitle}>
              To curate phase-specific wellness guides and pad reminders, let's establish your profile.
            </Text>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>How old are you?</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={String(age)}
                  onChangeText={(val) => setAge(Math.max(1, parseInt(val) || 0))}
                />
                <Text style={styles.inputTag}>years old</Text>
              </View>
            </View>
          </View>
        )}

        {/* Step 2: Cycle Parameters */}
        {step === 2 && (
          <View>
            <View style={styles.iconCircle}>
              <Clock size={24} color="#E17FA0" />
            </View>
            <Text style={styles.title}>Your average cycle length</Text>
            <Text style={styles.subtitle}>
              This helps predict your upcoming cycle phases. Irregular cycles can be adjusted at any time.
            </Text>

            <View style={styles.paramContainer}>
              <Text style={styles.label}>Average cycle length (days)</Text>
              <View style={styles.numberAdjuster}>
                <TouchableOpacity 
                  style={styles.adjustBtn}
                  onPress={() => setCycleLength(Math.max(20, cycleLength - 1))}
                >
                  <Text style={styles.adjustBtnText}>-</Text>
                </TouchableOpacity>
                <Text style={styles.adjustValue}>{cycleLength} days</Text>
                <TouchableOpacity 
                  style={styles.adjustBtn}
                  onPress={() => setCycleLength(Math.min(45, cycleLength + 1))}
                >
                  <Text style={styles.adjustBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.paramContainer}>
              <Text style={styles.label}>Average period duration (days)</Text>
              <View style={styles.numberAdjuster}>
                <TouchableOpacity 
                  style={styles.adjustBtn}
                  onPress={() => setPeriodLength(Math.max(2, periodLength - 1))}
                >
                  <Text style={styles.adjustBtnText}>-</Text>
                </TouchableOpacity>
                <Text style={styles.adjustValue}>{periodLength} days</Text>
                <TouchableOpacity 
                  style={styles.adjustBtn}
                  onPress={() => setPeriodLength(Math.min(10, periodLength + 1))}
                >
                  <Text style={styles.adjustBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {/* Step 3: Last Period Date */}
        {step === 3 && (
          <View>
            <View style={styles.iconCircle}>
              <Calendar size={24} color="#E17FA0" />
            </View>
            <Text style={styles.title}>When did your last period start?</Text>
            <Text style={styles.subtitle}>
              We use this date as the starting point for phase cycle calculations.
            </Text>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Enter Date (YYYY-MM-DD)</Text>
              <TextInput
                style={styles.dateInput}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#A94A72"
                value={lastPeriodStart}
                onChangeText={setLastPeriodStart}
              />
            </View>
          </View>
        )}

        {/* Step 4: Health Profile Type */}
        {step === 4 && (
          <View>
            <View style={styles.iconCircle}>
              <Heart size={24} color="#E17FA0" />
            </View>
            <Text style={styles.title}>Choose your health profile</Text>
            <Text style={styles.subtitle}>
              GoDiva adapts dashboard layouts, symptom logging, and reminders for irregular cycles.
            </Text>
            
            <View style={styles.optionsContainer}>
              <TouchableOpacity 
                style={[styles.optionCard, profileType === 'regular' && styles.optionCardActive]}
                onPress={() => setProfileType('regular')}
              >
                <Text style={styles.optionTitle}>Regular Cycles</Text>
                <Text style={styles.optionDescription}>
                  Predictable phases, regular monthly periods, standard timing calculations.
                </Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.optionCard, profileType === 'irregular' && styles.optionCardActive]}
                onPress={() => setProfileType('irregular')}
              >
                <Text style={styles.optionTitle}>Irregular Cycles / PCOS / PCOD</Text>
                <Text style={styles.optionDescription}>
                  Variable timings. Adapt to symptoms, track period history without assuming exact cycle counts.
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.footerButtons}>
          {step > 1 ? (
            <TouchableOpacity 
              style={styles.backButton}
              onPress={handlePrev}
              disabled={loading}
            >
              <ChevronLeft size={16} color="#A94A72" />
              <Text style={styles.backButtonText}>Back</Text>
            </TouchableOpacity>
          ) : null}

          <TouchableOpacity 
            style={styles.nextButton}
            onPress={handleNext}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Text style={styles.nextButtonText}>
                  {step === totalSteps ? 'Save & Finish' : 'Next'}
                </Text>
                {step === totalSteps ? (
                  <Sparkles size={16} color="#ffffff" />
                ) : (
                  <ChevronRight size={16} color="#ffffff" />
                )}
              </>
            )}
          </TouchableOpacity>
        </View>

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#FFF3F7',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 32,
    borderWidth: 1.5,
    borderColor: '#FBDCE9',
    padding: 24,
    shadowColor: '#E17FA0',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  stepTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: '#A94A72',
    letterSpacing: 1,
    flex: 1,
  },
  indicatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  indicator: {
    height: 6,
    borderRadius: 99,
  },
  indicatorInactive: {
    width: 6,
    backgroundColor: '#FBDCE9',
  },
  indicatorCompleted: {
    width: 12,
    backgroundColor: '#F6C4DA',
  },
  indicatorActive: {
    width: 24,
    backgroundColor: '#E17FA0',
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: '#FFF3F7',
    borderWidth: 1,
    borderColor: '#FBDCE9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#6B3F5E',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13,
    color: '#7A3E63',
    lineHeight: 18,
    marginBottom: 20,
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B3F5E',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3F7',
    borderWidth: 1,
    borderColor: '#FBDCE9',
    borderRadius: 16,
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 18,
    color: '#6B3F5E',
    fontWeight: '800',
  },
  inputTag: {
    fontSize: 12,
    fontWeight: '700',
    color: '#A94A72',
  },
  dateInput: {
    backgroundColor: '#FFF3F7',
    borderWidth: 1,
    borderColor: '#FBDCE9',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 18,
    color: '#6B3F5E',
    fontWeight: '800',
    textAlign: 'center',
  },
  paramContainer: {
    marginBottom: 20,
  },
  numberAdjuster: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF3F7',
    borderWidth: 1,
    borderColor: '#FBDCE9',
    borderRadius: 16,
    padding: 6,
  },
  adjustBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  adjustBtnText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#E17FA0',
  },
  adjustValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#6B3F5E',
  },
  optionsContainer: {
    gap: 12,
  },
  optionCard: {
    borderWidth: 1.5,
    borderColor: '#FBDCE9',
    borderRadius: 16,
    padding: 16,
    backgroundColor: '#ffffff',
  },
  optionCardActive: {
    borderColor: '#E17FA0',
    backgroundColor: '#FFF3F7',
  },
  optionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#6B3F5E',
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 11,
    color: '#7A3E63',
    lineHeight: 15,
  },
  footerButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
    borderTopWidth: 1,
    borderTopColor: '#FFF3F7',
    paddingTop: 16,
  },
  backButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#FBDCE9',
    borderWidth: 1.5,
    borderRadius: 16,
    paddingVertical: 12,
    gap: 6,
  },
  backButtonText: {
    color: '#A94A72',
    fontSize: 13,
    fontWeight: '700',
  },
  nextButton: {
    flex: 2,
    flexDirection: 'row',
    backgroundColor: '#E17FA0',
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    shadowColor: '#E17FA0',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  nextButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800',
  },
  errorAlert: {
    backgroundColor: '#FFF5F5',
    borderColor: '#FED7D7',
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    color: '#C53030',
    fontSize: 12,
    fontWeight: '700',
  },
});
