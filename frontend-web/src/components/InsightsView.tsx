import { useState, useEffect } from 'react';
import { Sparkles, BarChart2, Droplet, Heart, AlertCircle, TrendingUp } from 'lucide-react';
import { api } from '../api';
import { InsightsData } from '../types';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, 
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';

const MOOD_COLORS: Record<string, string> = {
  Happy: '#FFD166',
  Tired: '#83C5BE',
  Cramps: '#E07A5F',
  Irritated: '#F25C54',
  Low: '#8D99AE',
  Calm: '#81B29A',
};

const DEFAULT_COLORS = ['#E17FA0', '#C79EE8', '#7F77DD', '#4FA98C', '#FFB594'];

export default function InsightsView() {
  const [data, setData] = useState<InsightsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchInsights = async () => {
      try {
        setLoading(true);
        const res = await api.getInsights();
        setData(res);
      } catch (err) {
        console.error('Failed to load insights data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchInsights();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-brand-700 font-bold">
        Analyzing your cycles & trends...
      </div>
    );
  }

  if (!data) return null;

  const hasHydrationData = data.hydration_history && data.hydration_history.length > 0;
  const hasMoodData = data.mood_distribution && data.mood_distribution.length > 0;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center gap-2">
        <span className="p-2 bg-brand-50 rounded-xl text-brand-500">
          <BarChart2 size={18} />
        </span>
        <div>
          <h2 className="heading-font text-xl font-bold text-brand-900">Your Insights</h2>
          <p className="text-xs text-brand-700 mt-0.5">Cycle patterns, symptom logs, and health analytics over time.</p>
        </div>
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white border border-brand-100 rounded-3xl p-5 shadow-sm text-center">
          <span className="text-[10px] font-bold text-brand-600 uppercase tracking-wider">Avg Cycle Length</span>
          <p className="heading-font text-3xl font-extrabold text-brand-500 mt-2">{data.average_cycle_length}d</p>
          <span className="text-[10px] text-brand-650 font-bold block mt-1">days between cycles</span>
        </div>

        <div className="bg-white border border-brand-100 rounded-3xl p-5 shadow-sm text-center">
          <span className="text-[10px] font-bold text-brand-600 uppercase tracking-wider">Avg Period Length</span>
          <p className="heading-font text-3xl font-extrabold text-purple-500 mt-2">{data.average_period_duration}d</p>
          <span className="text-[10px] text-brand-650 font-bold block mt-1">days of menstruation</span>
        </div>

        <div className="bg-white border border-brand-100 rounded-3xl p-5 shadow-sm text-center">
          <span className="text-[10px] font-bold text-brand-600 uppercase tracking-wider">Water Consistency</span>
          <p className="heading-font text-3xl font-extrabold text-emerald-500 mt-2">{data.hydration_consistency}%</p>
          <span className="text-[10px] text-brand-650 font-bold block mt-1">days meeting 8 glass goal</span>
        </div>

        <div className="bg-white border border-brand-100 rounded-3xl p-5 shadow-sm text-center">
          <span className="text-[10px] font-bold text-brand-600 uppercase tracking-wider">Logged Cycles</span>
          <p className="heading-font text-3xl font-extrabold text-brand-900 mt-2">{data.cycle_history.length}</p>
          <span className="text-[10px] text-brand-650 font-bold block mt-1">historical cycles logged</span>
        </div>

      </div>

      {/* Grid: Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Chart 1: Hydration history */}
        <div className="card-glass rounded-3xl p-5 flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-4">
            <span className="p-2 bg-emerald-50 rounded-xl text-emerald-500">
              <Droplet size={16} fill="#A7F3D0" />
            </span>
            <span className="heading-font font-bold text-brand-900 text-sm">Water Intake History</span>
          </div>

          <div className="h-64 w-full mt-2">
            {hasHydrationData ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.hydration_history} margin={{ left: -20, bottom: 0, right: 10 }}>
                  <XAxis dataKey="date" stroke="#9C6E8C" fontSize={10} tickLine={false} />
                  <YAxis stroke="#9C6E8C" fontSize={10} allowDecimals={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ background: '#FFF3F7', border: '1px solid #FBDCE9', borderRadius: '12px' }}
                    labelStyle={{ fontWeight: 'bold', color: '#6B3F5E', fontSize: '12px' }}
                  />
                  <Bar dataKey="glasses" fill="#4FA98C" radius={[6, 6, 0, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-xs text-brand-600 font-semibold">
                Drink water and log daily check-ins to populate this chart.
              </div>
            )}
          </div>
        </div>

        {/* Chart 2: Mood distribution */}
        <div className="card-glass rounded-3xl p-5 flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-4">
            <span className="p-2 bg-brand-50 rounded-xl text-brand-500">
              <Heart size={16} fill="#F6C4DA" />
            </span>
            <span className="heading-font font-bold text-brand-900 text-sm">Mood Log Distribution</span>
          </div>

          <div className="h-64 w-full flex items-center justify-center mt-2 relative">
            {hasMoodData ? (
              <div className="w-full h-full flex flex-col md:flex-row items-center gap-4">
                <div className="w-full md:w-1/2 h-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.mood_distribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {data.mood_distribution.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={MOOD_COLORS[entry.name] || DEFAULT_COLORS[index % DEFAULT_COLORS.length]} 
                          />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value) => [`${value} logs`, 'Count']}
                        contentStyle={{ background: '#FFF3F7', border: '1px solid #FBDCE9', borderRadius: '12px' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="w-full md:w-1/2 flex flex-col gap-2 max-md:pb-4 max-md:max-h-24 overflow-y-auto">
                  {data.mood_distribution.map((entry, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs font-bold px-3">
                      <div className="flex items-center gap-2 text-brand-850">
                        <span 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: MOOD_COLORS[entry.name] || DEFAULT_COLORS[idx % DEFAULT_COLORS.length] }} 
                        />
                        <span>{entry.name}</span>
                      </div>
                      <span className="text-brand-600">{entry.percentage}%</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-xs text-brand-600 font-semibold">
                Submit moods in daily check-ins to view distribution maps.
              </div>
            )}
          </div>
        </div>

        {/* Feature 3: Common Symptoms List */}
        <div className="card-glass rounded-3xl p-5 flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-4">
            <span className="p-2 bg-purple-50 rounded-xl text-purple-500">
              <AlertCircle size={16} />
            </span>
            <span className="heading-font font-bold text-brand-900 text-sm">Most Common Symptoms</span>
          </div>

          <div className="flex-1 flex flex-col justify-center min-h-[160px] my-3">
            {data.most_common_symptoms && data.most_common_symptoms.length > 0 ? (
              <div className="space-y-3">
                {data.most_common_symptoms.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-brand-600 w-5">{idx + 1}.</span>
                      <span className="text-xs font-bold text-brand-900 bg-brand-50/50 border border-brand-100 px-3 py-1.5 rounded-full">
                        {item.symptom}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-lg">
                      Logged {item.count} {item.count === 1 ? 'time' : 'times'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-xs font-semibold text-brand-600 space-y-1">
                <Sparkles className="mx-auto text-brand-200" size={24} />
                <p>No symptoms logged yet.</p>
                <p className="text-[10px] text-brand-600">Track cycle details inside the morning check-in questionnaire.</p>
              </div>
            )}
          </div>
        </div>

        {/* Feature 4: Cycle Length Variability */}
        <div className="card-glass rounded-3xl p-5 flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-4">
            <span className="p-2 bg-pink-50 rounded-xl text-pink-500">
              <TrendingUp size={16} />
            </span>
            <span className="heading-font font-bold text-brand-900 text-sm">Logged Cycle Timeline</span>
          </div>

          <div className="h-44 w-full mt-2">
            {data.cycle_history && data.cycle_history.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.cycle_history} margin={{ left: -20, bottom: 0, right: 10 }}>
                  <XAxis 
                    dataKey="start_date" 
                    stroke="#9C6E8C" 
                    fontSize={9} 
                    tickFormatter={(val) => new Date(val).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    tickLine={false}
                  />
                  <YAxis stroke="#9C6E8C" fontSize={10} allowDecimals={false} tickLine={false} />
                  <Tooltip 
                    labelFormatter={(val) => `Period started: ${new Date(val).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`}
                    formatter={(value) => [`${value} days`, 'Duration']}
                    contentStyle={{ background: '#FFF3F7', border: '1px solid #FBDCE9', borderRadius: '12px' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="duration" 
                    stroke="#E17FA0" 
                    strokeWidth={2.5} 
                    dot={{ fill: '#E17FA0', r: 4 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-xs text-brand-600 font-semibold text-center">
                Log multiple period cycle intervals on your calendar tab to trace timeline fluctuations.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
