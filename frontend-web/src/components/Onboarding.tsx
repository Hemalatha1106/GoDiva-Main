import { useState } from 'react';
import { Sparkles, Calendar, ChevronRight, ChevronLeft, Heart, User, Clock } from 'lucide-react';
import { UserProfile } from '../types';
import confetti from 'canvas-confetti';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const [age, setAge] = useState<number>(24);
  const [cycleLength, setCycleLength] = useState<number>(28);
  const [periodLength, setPeriodLength] = useState<number>(5);
  const [lastPeriodStart, setLastPeriodStart] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [profileType, setProfileType] = useState<'regular' | 'irregular'>('regular');
  const [loading, setLoading] = useState(false);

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

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const profile: UserProfile = {
        age,
        average_cycle_length: cycleLength,
        average_period_length: periodLength,
        last_period_start: lastPeriodStart,
        profile_type: profileType,
      };
      
      // Trigger canvas-confetti for a beautiful celebration of onboarding completion
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#E17FA0', '#F6C4DA', '#C7548A', '#FBDCE9']
      });

      onComplete(profile);
    } catch (err) {
      alert('Error saving profile. Please check parameters.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[85vh] px-4 py-8">
      {/* Onboarding Card */}
      <div className="w-full max-w-md bg-white/95 rounded-3xl border border-brand-100 shadow-xl p-8 transition-all relative overflow-hidden">
        
        {/* Subtle Decorative Elements */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-brand-50 to-brand-100 rounded-bl-full -z-10 opacity-60" />
        <div className="absolute bottom-0 left-0 w-16 h-16 bg-gradient-to-tr from-brand-50 to-brand-100 rounded-tr-full -z-10 opacity-60" />

        {/* Step Indicator Progress Bar */}
        <div className="flex items-center justify-between mb-8">
          <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">
            Step {step} of {totalSteps}
          </span>
          <div className="flex gap-1.5">
            {Array.from({ length: totalSteps }).map((_, idx) => (
              <div
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx + 1 === step
                    ? 'w-6 bg-brand-500'
                    : idx + 1 < step
                    ? 'w-3 bg-brand-200'
                    : 'w-1.5 bg-brand-100'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Form Screens */}
        {step === 1 && (
          <div className="animate-fade-in">
            <div className="w-12 h-12 bg-brand-50 rounded-2xl flex items-center justify-center mb-6">
              <User className="text-brand-500" size={24} />
            </div>
            <h2 className="heading-font text-2xl font-bold text-brand-900 mb-2">
              Let's get to know you
            </h2>
            <p className="text-sm text-brand-700 mb-6">
              To curate phase-specific wellness guides and pad reminders, let's establish your profile.
            </p>
            <div className="space-y-2">
              <label className="text-sm font-bold text-brand-800">How old are you?</label>
              <div className="relative">
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(Math.max(1, parseInt(e.target.value) || 0))}
                  className="w-full bg-brand-50/50 border border-brand-200 rounded-2xl py-3.5 px-4 text-brand-900 font-bold focus:outline-none focus:border-brand-500 focus:bg-white transition-all text-lg"
                  min="5"
                  max="100"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-brand-600">
                  years old
                </span>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-fade-in">
            <div className="w-12 h-12 bg-brand-50 rounded-2xl flex items-center justify-center mb-6">
              <Clock className="text-brand-500" size={24} />
            </div>
            <h2 className="heading-font text-2xl font-bold text-brand-900 mb-2">
              Your average cycle length
            </h2>
            <p className="text-sm text-brand-700 mb-6">
              This helps predict your upcoming cycle phases. Irregular cycles can be adjusted at any time.
            </p>
            <div className="space-y-5">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-bold text-brand-800">Average cycle length</label>
                  <span className="text-sm font-bold text-brand-600">{cycleLength} days</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="45"
                  value={cycleLength}
                  onChange={(e) => setCycleLength(parseInt(e.target.value))}
                  className="w-full h-2 bg-brand-100 rounded-lg appearance-none cursor-pointer accent-brand-500"
                />
                <div className="flex justify-between text-xs text-brand-600 font-semibold px-1">
                  <span>20 days</span>
                  <span>28 days (avg)</span>
                  <span>45 days</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-bold text-brand-800">Average period duration</label>
                  <span className="text-sm font-bold text-brand-600">{periodLength} days</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="10"
                  value={periodLength}
                  onChange={(e) => setPeriodLength(parseInt(e.target.value))}
                  className="w-full h-2 bg-brand-100 rounded-lg appearance-none cursor-pointer accent-brand-500"
                />
                <div className="flex justify-between text-xs text-brand-600 font-semibold px-1">
                  <span>2 days</span>
                  <span>5 days (avg)</span>
                  <span>10 days</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-fade-in">
            <div className="w-12 h-12 bg-brand-50 rounded-2xl flex items-center justify-center mb-6">
              <Calendar className="text-brand-500" size={24} />
            </div>
            <h2 className="heading-font text-2xl font-bold text-brand-900 mb-2">
              When did your last period start?
            </h2>
            <p className="text-sm text-brand-700 mb-6">
              We use this date as the starting point for phase cycle calculations.
            </p>
            <div className="space-y-2">
              <label className="text-sm font-bold text-brand-800">Select Date</label>
              <input
                type="date"
                value={lastPeriodStart}
                onChange={(e) => setLastPeriodStart(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
                className="w-full bg-brand-50/50 border border-brand-200 rounded-2xl py-3.5 px-4 text-brand-900 font-bold focus:outline-none focus:border-brand-500 focus:bg-white transition-all text-lg"
              />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="animate-fade-in">
            <div className="w-12 h-12 bg-brand-50 rounded-2xl flex items-center justify-center mb-6">
              <Heart className="text-brand-500" size={24} />
            </div>
            <h2 className="heading-font text-2xl font-bold text-brand-900 mb-2">
              Choose your health profile
            </h2>
            <p className="text-sm text-brand-700 mb-6">
              GoDiva adapts dashboard layouts, symptom logging, and reminders for irregular cycles.
            </p>
            <div className="grid grid-cols-1 gap-4">
              <button
                type="button"
                onClick={() => setProfileType('regular')}
                className={`text-left p-4.5 rounded-2xl border-2 transition-all cursor-pointer ${
                  profileType === 'regular'
                    ? 'border-brand-500 bg-brand-50/20'
                    : 'border-brand-100 hover:border-brand-200'
                }`}
              >
                <div className="font-bold text-brand-900">Regular Cycles</div>
                <div className="text-xs text-brand-700 mt-1">
                  Predictable phases, regular monthly periods, standard timing calculations.
                </div>
              </button>

              <button
                type="button"
                onClick={() => setProfileType('irregular')}
                className={`text-left p-4.5 rounded-2xl border-2 transition-all cursor-pointer ${
                  profileType === 'irregular'
                    ? 'border-brand-500 bg-brand-50/20'
                    : 'border-brand-100 hover:border-brand-200'
                }`}
              >
                <div className="font-bold text-brand-900">Irregular Cycles / PCOS / PCOD</div>
                <div className="text-xs text-brand-700 mt-1">
                  Variable timings. Adapt to symptoms, track period history without assuming exact cycle counts.
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-4 mt-8 pt-4 border-t border-brand-50">
          {step > 1 && (
            <button
              onClick={handlePrev}
              className="flex-1 flex items-center justify-center gap-2 border border-brand-200 text-brand-700 hover:bg-brand-50 font-bold py-3.5 px-6 rounded-2xl transition-all cursor-pointer text-sm"
              disabled={loading}
            >
              <ChevronLeft size={16} /> Back
            </button>
          )}
          <button
            onClick={handleNext}
            className={`flex-1 flex items-center justify-center gap-2 bg-brand-500 hover:bg-brand-600 text-white font-bold py-3.5 px-6 rounded-2xl transition-all shadow-md shadow-brand-500/10 cursor-pointer text-sm ${
              loading ? 'opacity-70 cursor-not-allowed' : ''
            }`}
            disabled={loading}
          >
            {step === totalSteps ? (
              <>
                Save & Finish <Sparkles size={16} />
              </>
            ) : (
              <>
                Next <ChevronRight size={16} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
