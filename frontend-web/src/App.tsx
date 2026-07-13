import React, { useState, useEffect } from 'react';
import { 
  Flower2, LogOut, LayoutDashboard, Calendar as CalendarIcon, 
  MapPin, BarChart2, Settings, Lock, User, Sparkles
} from 'lucide-react';
import { api, authStorage } from './api';
import { DashboardState, PeriodLog, UserProfile, DailyLog } from './types';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import CalendarView from './components/CalendarView';
import RestroomLocator from './components/RestroomLocator';
import InsightsView from './components/InsightsView';

type Tab = 'dashboard' | 'calendar' | 'restrooms' | 'insights' | 'settings';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(authStorage.isLoggedIn());
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  
  // Auth Form State
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [authError, setAuthError] = useState<string>('');

  // Dashboard Data State
  const [dashboardState, setDashboardState] = useState<DashboardState | null>(null);
  const [periods, setPeriods] = useState<PeriodLog[]>([]);

  // Calculate local client YYYY-MM-DD date safely
  const getLocalDateString = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const todayStr = getLocalDateString();

  useEffect(() => {
    if (isLoggedIn) {
      loadUserData();
    } else {
      setLoading(false);
    }
  }, [isLoggedIn]);

  const loadUserData = async () => {
    try {
      setLoading(true);
      const dash = await api.getDashboard(todayStr);
      setDashboardState(dash);
      if (dash.has_profile) {
        const pList = await api.getPeriods();
        setPeriods(pList);
      }
    } catch (err) {
      console.error('Failed to load user profile/dashboard metrics', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!username || !password) return;

    try {
      if (authMode === 'login') {
        await api.login(username, password);
        setIsLoggedIn(true);
      } else {
        await api.register(username, password);
        // Automatically log in after registration
        await api.login(username, password);
        setIsLoggedIn(true);
      }
      setUsername('');
      setPassword('');
    } catch (err: any) {
      setAuthError(err.message || 'Authentication failed. Please try again.');
    }
  };

  const handleOnboardingComplete = async (profile: UserProfile) => {
    try {
      setLoading(true);
      await api.saveProfile(profile);
      await loadUserData();
    } catch (err) {
      alert('Failed to save profile onboarding details.');
    }
  };

  const handleUpdateLog = async (logData: Omit<DailyLog, 'id' | 'user_id'>) => {
    try {
      await api.saveDailyLog(logData);
      // Reload dashboard metrics to reflect change
      const updatedDash = await api.getDashboard(todayStr);
      setDashboardState(updatedDash);
    } catch (err) {
      console.error('Failed to save daily check-in log data', err);
    }
  };

  const handleLogPeriodStart = async () => {
    try {
      await api.addPeriod(todayStr, null);
      await loadUserData();
      setActiveTab('calendar');
    } catch (err) {
      console.error('Failed to save period log start date', err);
    }
  };

  const handleAddPeriod = async (start: string, end: string | null) => {
    try {
      await api.addPeriod(start, end);
      await loadUserData();
    } catch (err) {
      console.error('Failed to save period log', err);
    }
  };

  const handleDeletePeriod = async (id: number) => {
    if (!confirm('Are you sure you want to delete this period entry?')) return;
    try {
      await api.deletePeriod(id);
      await loadUserData();
    } catch (err) {
      console.error('Failed to delete period entry', err);
    }
  };

  const handleLogout = () => {
    api.logout();
    setIsLoggedIn(false);
    setDashboardState(null);
    setPeriods([]);
    setActiveTab('dashboard');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-3">
          <Flower2 className="mx-auto text-brand-500 animate-spin-slow" size={48} />
          <p className="heading-font text-lg font-bold text-brand-900">Loading GoDiva...</p>
        </div>
      </div>
    );
  }

  // 1. Not Logged In - Render Auth Screen
  if (!isLoggedIn) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen px-4">
        <div className="w-full max-w-md bg-white/90 border border-brand-100 rounded-[32px] p-8 shadow-xl relative overflow-hidden">
          
          <div className="absolute top-0 right-0 w-28 h-28 bg-brand-50 rounded-bl-full -z-10 opacity-70" />
          <div className="absolute bottom-0 left-0 w-20 h-20 bg-brand-50 rounded-tr-full -z-10 opacity-70" />

          {/* Logo Branding */}
          <div className="text-center space-y-1 mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-brand-50 border border-brand-100 rounded-2xl text-brand-600 mb-2">
              <Flower2 size={32} />
            </div>
            <h1 className="heading-font text-3xl font-extrabold text-brand-900 tracking-tight">GoDiva</h1>
            <p className="text-xs text-brand-600 font-bold uppercase tracking-widest">Never get caught unprepared.</p>
          </div>

          {/* Auth Tab Picker */}
          <div className="flex bg-brand-50 p-1.5 rounded-2xl mb-6">
            <button
              onClick={() => { setAuthMode('login'); setAuthError(''); }}
              className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                authMode === 'login' ? 'bg-white text-brand-950 shadow-sm' : 'text-brand-700 hover:text-brand-950'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setAuthMode('register'); setAuthError(''); }}
              className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                authMode === 'register' ? 'bg-white text-brand-950 shadow-sm' : 'text-brand-700 hover:text-brand-950'
              }`}
            >
              Create Account
            </button>
          </div>

          {authError && (
            <div className="bg-red-50 text-red-950 text-xs font-bold p-3.5 rounded-2xl border border-red-100 mb-4">
              ⚠️ {authError}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-brand-850">Username</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-600">
                  <User size={16} />
                </span>
                <input
                  type="text"
                  required
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-brand-50/50 border border-brand-200 rounded-2xl py-3 px-10 text-xs text-brand-900 font-bold focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-brand-850">Password</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-600">
                  <Lock size={16} />
                </span>
                <input
                  type="password"
                  required
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-brand-50/50 border border-brand-200 rounded-2xl py-3 px-10 text-xs text-brand-900 font-bold focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-brand-500 hover:bg-brand-600 text-white font-bold py-3.5 px-6 rounded-2xl transition-all shadow-md shadow-brand-500/10 cursor-pointer text-sm mt-2"
            >
              {authMode === 'login' ? 'Sign In' : 'Register Account'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // 2. Logged In, but No Health Profile Completed - Render Onboarding
  if (dashboardState && !dashboardState.has_profile) {
    return (
      <div className="min-h-screen py-8">
        <Onboarding onComplete={handleOnboardingComplete} />
      </div>
    );
  }

  // 3. Authenticated & Onboarded - Main Application View
  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6 md:py-10">
      
      {/* Shell Header */}
      <header className="flex justify-between items-center mb-8 bg-white/50 border border-brand-100 rounded-3xl py-4 px-6 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="p-2 bg-brand-50 rounded-xl text-brand-500">
            <Flower2 size={22} className="animate-pulse-slow" />
          </span>
          <div>
            <h1 className="heading-font text-lg font-bold text-brand-900 leading-tight">GoDiva</h1>
            <p className="text-[10px] text-brand-600 font-bold uppercase tracking-wider">Companion</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-xs font-bold text-brand-700 bg-brand-50 px-3.5 py-1.5 rounded-full border border-brand-100">
             {dashboardState?.profile?.profile_type === 'irregular' 
               ? 'Irregular Cycle Mode' 
               : 'Regular Cycle Mode'
             }
          </span>
          <button
            onClick={handleLogout}
            className="p-2 border border-brand-200 text-brand-700 hover:text-brand-900 hover:bg-brand-50 rounded-xl transition-all cursor-pointer"
            title="Log Out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* Tab Navigation Layout */}
      <nav className="flex bg-white/60 border border-brand-100 p-1.5 rounded-[22px] mb-8 overflow-x-auto gap-1">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex-1 py-3 px-4 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === 'dashboard' ? 'bg-brand-500 text-white shadow-sm' : 'text-brand-700 hover:text-brand-900'
          }`}
        >
          <LayoutDashboard size={14} /> Dashboard
        </button>
        <button
          onClick={() => setActiveTab('calendar')}
          className={`flex-1 py-3 px-4 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === 'calendar' ? 'bg-brand-500 text-white shadow-sm' : 'text-brand-700 hover:text-brand-900'
          }`}
        >
          <CalendarIcon size={14} /> Calendar
        </button>
        <button
          onClick={() => setActiveTab('restrooms')}
          className={`flex-1 py-3 px-4 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === 'restrooms' ? 'bg-brand-500 text-white shadow-sm' : 'text-brand-700 hover:text-brand-900'
          }`}
        >
          <MapPin size={14} /> Restrooms
        </button>
        <button
          onClick={() => setActiveTab('insights')}
          className={`flex-1 py-3 px-4 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === 'insights' ? 'bg-brand-500 text-white shadow-sm' : 'text-brand-700 hover:text-brand-900'
          }`}
        >
          <BarChart2 size={14} /> Insights
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`flex-1 py-3 px-4 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === 'settings' ? 'bg-brand-500 text-white shadow-sm' : 'text-brand-700 hover:text-brand-900'
          }`}
        >
          <Settings size={14} /> Settings
        </button>
      </nav>

      {/* Primary Container Views */}
      <main className="transition-all duration-300">
        {activeTab === 'dashboard' && dashboardState && (
          <Dashboard 
            state={dashboardState} 
            onUpdateLog={handleUpdateLog}
            onLogPeriodStart={handleLogPeriodStart}
          />
        )}
        
        {activeTab === 'calendar' && dashboardState?.profile && (
          <CalendarView 
            profile={dashboardState.profile}
            periods={periods}
            onAddPeriod={handleAddPeriod}
            onDeletePeriod={handleDeletePeriod}
          />
        )}

        {activeTab === 'restrooms' && (
          <RestroomLocator />
        )}

        {activeTab === 'insights' && (
          <InsightsView />
        )}

        {activeTab === 'settings' && dashboardState?.profile && (
          <div className="card-glass rounded-3xl p-8 space-y-6">
            <h3 className="heading-font text-lg font-bold text-brand-900 flex items-center gap-2">
              <Settings size={20} /> App Settings
            </h3>
            <p className="text-xs text-brand-700">Configure your cycle targets or change your irregular health profiles.</p>

            <hr className="border-brand-50" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-brand-900 uppercase tracking-wide">Cycle Parameters</h4>
                
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-brand-850">Average Cycle Length (days)</label>
                  <input
                    type="number"
                    value={dashboardState.profile.average_cycle_length}
                    onChange={async (e) => {
                      const val = Math.max(20, Math.min(45, parseInt(e.target.value) || 28));
                      await api.saveProfile({ ...dashboardState.profile!, average_cycle_length: val });
                      await loadUserData();
                    }}
                    className="w-full bg-brand-50/50 border border-brand-200 rounded-xl py-2.5 px-4 text-xs font-bold text-brand-900 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-brand-850">Average Period Length (days)</label>
                  <input
                    type="number"
                    value={dashboardState.profile.average_period_length}
                    onChange={async (e) => {
                      const val = Math.max(2, Math.min(10, parseInt(e.target.value) || 5));
                      await api.saveProfile({ ...dashboardState.profile!, average_period_length: val });
                      await loadUserData();
                    }}
                    className="w-full bg-brand-50/50 border border-brand-200 rounded-xl py-2.5 px-4 text-xs font-bold text-brand-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-xs font-bold text-brand-900 uppercase tracking-wide">Health Profile Selection</h4>
                <div className="flex gap-4">
                  <button
                    onClick={async () => {
                      await api.saveProfile({ ...dashboardState.profile!, profile_type: 'regular' });
                      await loadUserData();
                    }}
                    className={`flex-1 py-3 border rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                      dashboardState.profile.profile_type === 'regular'
                        ? 'border-brand-500 bg-brand-50/30 text-brand-900'
                        : 'border-brand-100 text-brand-700 hover:bg-brand-50'
                    }`}
                  >
                    Regular Cycle
                  </button>
                  <button
                    onClick={async () => {
                      await api.saveProfile({ ...dashboardState.profile!, profile_type: 'irregular' });
                      await loadUserData();
                    }}
                    className={`flex-1 py-3 border rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                      dashboardState.profile.profile_type === 'irregular'
                        ? 'border-brand-500 bg-brand-50/30 text-brand-900'
                        : 'border-brand-100 text-brand-700 hover:bg-brand-50'
                    }`}
                  >
                    Irregular / PCOS
                  </button>
                </div>
                <p className="text-[10px] text-brand-650 leading-relaxed font-semibold">
                  Choosing Irregular/PCOS mode updates dashboard structures, removes rigid day counters, 
                  and provides tailored anti-inflammatory nutrition/LISS guides.
                </p>
              </div>
            </div>

            <hr className="border-brand-50" />

            <div className="flex justify-between items-center">
              <div>
                <h4 className="text-xs font-bold text-red-700">Danger Zone</h4>
                <p className="text-[10px] text-brand-600 mt-0.5">Logging out deletes your token session.</p>
              </div>
              <button
                onClick={handleLogout}
                className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold text-xs py-2 px-4 rounded-xl transition-all cursor-pointer"
              >
                Log Out Session
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer Branding */}
      <footer className="text-center text-xs text-brand-600 font-bold mt-12 mb-6 flex items-center justify-center gap-1.5">
        <Sparkles size={12} className="text-brand-500 animate-pulse-slow" />
        GoDiva · Never get caught unprepared.
      </footer>
    </div>
  );
}
