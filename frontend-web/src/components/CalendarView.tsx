import React, { useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, Trash2, Eye, EyeOff, Sparkles } from 'lucide-react';
import { PeriodLog, UserProfile } from '../types';

interface CalendarViewProps {
  profile: UserProfile;
  periods: PeriodLog[];
  onAddPeriod: (start: string, end: string | null) => Promise<void>;
  onDeletePeriod: (id: number) => Promise<void>;
}

export default function CalendarView({ profile, periods, onAddPeriod, onDeletePeriod }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [showOvulation, setShowOvulation] = useState<boolean>(true);
  const [showAddLog, setShowAddLog] = useState<boolean>(false);
  
  // Log form state
  const [startDate, setStartDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState<string>('');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Calendar calculations
  const getDaysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
  const getFirstDayOfMonth = (y: number, m: number) => new Date(y, m, 1).getDay();

  const daysInMonth = getDaysInMonth(year, month);
  const firstDayIndex = getFirstDayOfMonth(year, month);

  // Month navigation helpers
  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleAddLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate) return;
    await onAddPeriod(startDate, endDate || null);
    setShowAddLog(false);
    setStartDate(new Date().toISOString().split('T')[0]);
    setEndDate('');
  };

  // Helper check: Is a specific date (YYYY-MM-DD) a period day?
  // Checks both past logs and computes predicted future period intervals.
  const checkDateStatus = (dateStr: string) => {
    const checkDt = new Date(dateStr);
    
    // 1. Check logged periods
    for (const log of periods) {
      const s = new Date(log.start_date);
      if (log.end_date) {
        const e = new Date(log.end_date);
        if (checkDt >= s && checkDt <= e) {
          return { status: 'period', isPrediction: false };
        }
      } else {
        // Ongoing period
        if (checkDt.toDateString() === s.toDateString() || checkDt >= s) {
          // Cap ongoing visually for safety
          const maxOngoing = new Date(s);
          maxOngoing.setDate(s.getDate() + profile.average_period_length - 1);
          if (checkDt <= maxOngoing) {
            return { status: 'period', isPrediction: false };
          }
        }
      }
    }

    // 2. Check future predictions (only if regular profile)
    if (profile.profile_type === 'regular' && periods.length > 0) {
      // Find latest logged start date
      const sorted = [...periods].sort((a, b) => new Date(b.start_date).getTime() - new Date(a.start_date).getTime());
      const latestStart = new Date(sorted[0].start_date);
      
      const diffTime = checkDt.getTime() - latestStart.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays > 0) {
        const cycleLen = profile.average_cycle_length;
        const periodLen = profile.average_period_length;
        
        const cycleDay = (diffDays % cycleLen) + 1;
        
        // Period days
        if (cycleDay <= periodLen) {
          return { status: 'period', isPrediction: true };
        }
        
        // Ovulation days (5-day window centered on Day C-14)
        const ovulationMid = cycleLen - 14;
        const ovulationStart = ovulation_mid_start(ovulationMid, periodLen);
        const ovulationEnd = ovulationStart + 4;
        
        if (showOvulation && cycleDay >= ovulationStart && cycleDay <= ovulationEnd) {
          return { status: 'ovulation', isPrediction: true };
        }
      }
    }

    return { status: 'normal', isPrediction: false };
  };

  const ovulation_mid_start = (mid: number, periodL: number) => {
    return Math.max(periodL + 1, mid - 2);
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Generate cells grid
  const cells = [];
  // Padding cells
  for (let i = 0; i < firstDayIndex; i++) {
    cells.push(<div key={`empty-${i}`} className="h-10" />);
  }
  // Days cells
  for (let day = 1; day <= daysInMonth; day++) {
    const formattedMonth = String(month + 1).padStart(2, '0');
    const formattedDay = String(day).padStart(2, '0');
    const dateStr = `${year}-${formattedMonth}-${formattedDay}`;
    const { status, isPrediction } = checkDateStatus(dateStr);

    let cellClass = 'h-10 w-10 flex items-center justify-center rounded-full text-xs font-bold transition-all relative cursor-pointer ';
    let dotClass = '';

    if (status === 'period') {
      if (isPrediction) {
        cellClass += 'bg-brand-50 text-brand-600 border border-dashed border-brand-500';
      } else {
        cellClass += 'bg-brand-500 text-white shadow-sm shadow-brand-500/10';
      }
    } else if (status === 'ovulation') {
      cellClass += 'bg-purple-100 text-purple-800 border border-purple-200';
    } else {
      cellClass += 'text-brand-900 hover:bg-brand-50/50 border border-transparent';
    }

    cells.push(
      <div 
        key={`day-${day}`} 
        className={cellClass}
        onClick={() => {
          setStartDate(dateStr);
          setShowAddLog(true);
        }}
      >
        {day}
        {dotClass && <span className={dotClass} />}
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header Panel */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="p-2 bg-brand-50 rounded-xl text-brand-500">
            <CalendarIcon size={18} />
          </span>
          <h2 className="heading-font text-xl font-bold text-brand-900">Cycle Calendar</h2>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowOvulation(!showOvulation)}
            className="p-2 border border-brand-200 hover:bg-brand-50 text-brand-700 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
            title="Toggle Ovulation Estimates"
          >
            {showOvulation ? <EyeOff size={14} /> : <Eye size={14} />}
            {showOvulation ? 'Hide Ovulation' : 'Show Ovulation'}
          </button>

          <button
            onClick={() => setShowAddLog(true)}
            className="bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs py-2 px-4 rounded-xl shadow-sm transition-all flex items-center gap-1 cursor-pointer"
          >
            <Plus size={14} /> Add Log
          </button>
        </div>
      </div>

      {/* Grid Layout: Calendar & History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Calendar Core Card */}
        <div className="card-glass rounded-3xl p-6 lg:col-span-8">
          
          {/* Calendar Controller */}
          <div className="flex items-center justify-between mb-6">
            <h3 className="heading-font font-bold text-brand-900 text-base">
              {monthNames[month]} {year}
            </h3>
            <div className="flex gap-1">
              <button
                onClick={handlePrevMonth}
                className="p-2 text-brand-700 hover:bg-brand-50 rounded-lg cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={handleNextMonth}
                className="p-2 text-brand-700 hover:bg-brand-50 rounded-lg cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Calendar Weekdays Headers */}
          <div className="grid grid-cols-7 gap-2 text-center text-[10px] font-extrabold text-brand-600 uppercase tracking-widest mb-4">
            <div>Sun</div>
            <div>Mon</div>
            <div>Tue</div>
            <div>Wed</div>
            <div>Thu</div>
            <div>Fri</div>
            <div>Sat</div>
          </div>

          {/* Calendar Cells Grid */}
          <div className="grid grid-cols-7 gap-2 justify-items-center">
            {cells}
          </div>

          {/* Visual Legend */}
          <div className="flex flex-wrap gap-4 justify-center border-t border-brand-50 pt-5 mt-6 text-xs font-bold text-brand-700">
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-full bg-brand-500" />
              <span>Logged Period</span>
            </div>
            {profile.profile_type === 'regular' && (
              <>
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-brand-50 border border-dashed border-brand-500" />
                  <span>Predicted Period</span>
                </div>
                {showOvulation && (
                  <div className="flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded-full bg-purple-100 border border-purple-200" />
                    <span>Ovulation Window</span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* History / Logs Panel */}
        <div className="card-glass rounded-3xl p-6 lg:col-span-4 flex flex-col justify-between">
          <div>
            <h3 className="heading-font font-bold text-brand-900 text-base mb-4">Period Logs</h3>
            
            {periods.length === 0 ? (
              <div className="text-center py-8 text-brand-600 space-y-2">
                <Sparkles className="mx-auto text-brand-200" size={32} />
                <p className="text-xs font-semibold">No periods logged yet.</p>
                <p className="text-[10px] text-brand-600">Onboarding start date will be used for predictions.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {periods.map((log) => {
                  const s = new Date(log.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                  const e = log.end_date 
                    ? new Date(log.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                    : 'Ongoing';
                  
                  return (
                    <div 
                      key={log.id} 
                      className="bg-brand-50/20 border border-brand-100 rounded-2xl p-3.5 flex items-center justify-between transition-all hover:bg-brand-50/40"
                    >
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-brand-900">
                          {s} - {e}
                        </div>
                        <div className="text-[10px] font-bold text-brand-600">
                          {log.end_date 
                            ? `${Math.floor((new Date(log.end_date).getTime() - new Date(log.start_date).getTime()) / (1000 * 60 * 60 * 24)) + 1} days` 
                            : 'Currently active'}
                        </div>
                      </div>
                      <button
                        onClick={() => log.id && onDeletePeriod(log.id)}
                        className="p-2 text-brand-700 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all cursor-pointer"
                        title="Delete Log"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-brand-50/40 border border-brand-100 rounded-2xl p-3 mt-4 text-[10px] font-semibold leading-relaxed">
            💡 Tapping any date grid square on the calendar quickly sets it as the period start date in the logging form.
          </div>
        </div>
      </div>

      {/* Add Log Modal */}
      {showAddLog && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <form 
            onSubmit={handleAddLogSubmit}
            className="bg-white w-full max-w-sm rounded-3xl border border-brand-100 p-6 space-y-4 relative shadow-2xl"
          >
            <h3 className="heading-font text-lg font-bold text-brand-900">Log Period Cycle</h3>
            <p className="text-xs text-brand-700">Enter your menstrual period interval to keep logs updated.</p>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-brand-850">Start Date</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-brand-50/50 border border-brand-200 rounded-xl py-2 px-3 text-xs text-brand-900 font-bold focus:outline-none focus:border-brand-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-brand-850">End Date (optional)</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={startDate}
                className="w-full bg-brand-50/50 border border-brand-200 rounded-xl py-2 px-3 text-xs text-brand-900 font-bold focus:outline-none focus:border-brand-500"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowAddLog(false)}
                className="flex-1 py-3 border border-brand-200 text-brand-700 hover:bg-brand-50 text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-3 bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer"
              >
                Save Log
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
