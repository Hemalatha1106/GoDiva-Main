import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, ScrollView, 
  ActivityIndicator, Platform 
} from 'react-native';
import { BarChart2, Droplet, Heart, AlertCircle, TrendingUp, Sparkles } from 'lucide-react-native';
import { api } from '../api';
import { InsightsData } from '../types';

const MOOD_COLORS: Record<string, string> = {
  happy: '#FFD166',
  tired: '#83C5BE',
  cramps: '#E07A5F',
  irritated: '#F25C54',
  low: '#8D99AE',
  calm: '#81B29A',
};

const DEFAULT_COLORS = ['#E17FA0', '#C79EE8', '#7F77DD', '#4FA98C', '#FFB594'];

export default function InsightsView() {
  const [data, setData] = useState<InsightsData | null>(null);
  const [loading, setLoading] = useState(true);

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
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#E17FA0" />
        <Text style={styles.loaderText}>Analyzing your cycles & trends...</Text>
      </View>
    );
  }

  if (!data) return null;

  const hasHydrationData = data.hydration_history && data.hydration_history.length > 0;
  const hasMoodData = data.mood_distribution && data.mood_distribution.length > 0;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      
      {/* Title */}
      <View style={styles.header}>
        <BarChart2 size={18} color="#C7548A" />
        <Text style={styles.title}>Your Insights</Text>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Avg Cycle Length</Text>
          <Text style={[styles.statValue, { color: '#E17FA0' }]}>{data.average_cycle_length}d</Text>
          <Text style={styles.statSub}>days between</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Avg Period Length</Text>
          <Text style={[styles.statValue, { color: '#C79EE8' }]}>{data.average_period_duration}d</Text>
          <Text style={styles.statSub}>days of bleeding</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Water Consistency</Text>
          <Text style={[styles.statValue, { color: '#4FA98C' }]}>{data.hydration_consistency}%</Text>
          <Text style={styles.statSub}>days met goal</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Logged Cycles</Text>
          <Text style={[styles.statValue, { color: '#6B3F5E' }]}>{data.cycle_history.length}</Text>
          <Text style={styles.statSub}>logged periods</Text>
        </View>
      </View>

      {/* Chart 1: Water Intake History */}
      <View style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <Droplet size={14} color="#0284c7" fill="#bae6fd" />
          <Text style={styles.chartTitle}>Water Intake History</Text>
        </View>

        {hasHydrationData ? (
          <View style={styles.barChartContainer}>
            <View style={styles.barChartRow}>
              {data.hydration_history.slice(-7).map((item, idx) => {
                const maxGlasses = 12;
                const progressHeight = Math.min(100, (item.glasses / maxGlasses) * 100);
                // Format date to simple month/day
                const dateParts = item.date.split('-');
                const label = dateParts.length > 2 ? `${dateParts[1]}/${dateParts[2]}` : item.date;

                return (
                  <View key={idx} style={styles.barColumn}>
                    <View style={styles.barTrack}>
                      <View style={[styles.barFill, { height: `${progressHeight}%`, backgroundColor: '#4FA98C' }]} />
                    </View>
                    <Text style={styles.barLabel}>{label}</Text>
                    <Text style={styles.barValue}>{item.glasses} gl</Text>
                  </View>
                );
              })}
            </View>
          </View>
        ) : (
          <Text style={styles.emptyChartText}>Drink water and log daily check-ins to populate this chart.</Text>
        )}
      </View>

      {/* Chart 2: Mood Distribution */}
      <View style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <Heart size={14} color="#E17FA0" fill="#F6C4DA" />
          <Text style={styles.chartTitle}>Mood Log Distribution</Text>
        </View>

        {hasMoodData ? (
          <View style={styles.moodList}>
            {data.mood_distribution.map((entry, idx) => {
              const color = MOOD_COLORS[entry.name.toLowerCase()] || DEFAULT_COLORS[idx % DEFAULT_COLORS.length];
              return (
                <View key={idx} style={styles.moodProgressRow}>
                  <View style={styles.moodInfoLabel}>
                    <View style={[styles.moodColorIndicator, { backgroundColor: color }]} />
                    <Text style={styles.moodNameText}>{entry.name}</Text>
                  </View>
                  
                  <View style={styles.moodProgressBarBg}>
                    <View style={[styles.moodProgressBarFill, { width: `${entry.percentage}%`, backgroundColor: color }]} />
                  </View>

                  <Text style={styles.moodPercentageText}>{entry.percentage}%</Text>
                </View>
              );
            })}
          </View>
        ) : (
          <Text style={styles.emptyChartText}>Submit moods in daily check-ins to view distribution maps.</Text>
        )}
      </View>

      {/* Common Symptoms List */}
      <View style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <AlertCircle size={14} color="#C79EE8" />
          <Text style={styles.chartTitle}>Most Common Symptoms</Text>
        </View>

        {data.most_common_symptoms && data.most_common_symptoms.length > 0 ? (
          <View style={styles.symptomsList}>
            {data.most_common_symptoms.map((item, idx) => (
              <View key={idx} style={styles.symptomRow}>
                <Text style={styles.symptomIndex}>{idx + 1}.</Text>
                <View style={styles.symptomBadge}>
                  <Text style={styles.symptomBadgeText}>{item.symptom}</Text>
                </View>
                <Text style={styles.symptomCount}>Logged {item.count} {item.count === 1 ? 'time' : 'times'}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptySymptoms}>
            <Sparkles size={20} color="#FBDCE9" />
            <Text style={styles.emptyText}>No symptoms logged yet.</Text>
          </View>
        )}
      </View>

      {/* Cycle Timeline */}
      <View style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <TrendingUp size={14} color="#E17FA0" />
          <Text style={styles.chartTitle}>Logged Cycle Timeline</Text>
        </View>

        {data.cycle_history && data.cycle_history.length > 0 ? (
          <View style={styles.timelineList}>
            {data.cycle_history.map((log, idx) => {
              const dateObj = new Date(log.start_date);
              const formattedDate = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
              return (
                <View key={idx} style={styles.timelineItem}>
                  <View style={styles.timelineDotLine}>
                    <View style={styles.timelineDot} />
                    {idx < data.cycle_history.length - 1 && <View style={styles.timelineLine} />}
                  </View>
                  <View style={styles.timelineContent}>
                    <Text style={styles.timelineDate}>{formattedDate}</Text>
                    <Text style={styles.timelineDur}>{log.duration ? `${log.duration} days cycle` : 'Ongoing'}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        ) : (
          <Text style={styles.emptyChartText}>Log multiple period cycle intervals on your calendar tab to trace timeline fluctuations.</Text>
        )}
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#FFF3F7',
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 12,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#FBDCE9',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: '#6B3F5E',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loaderText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#7A3E63',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  statCard: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#FBDCE9',
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: '#A94A72',
    textTransform: 'uppercase',
  },
  statValue: {
    fontSize: 22,
    fontWeight: '900',
    marginVertical: 4,
  },
  statSub: {
    fontSize: 8,
    fontWeight: '700',
    color: '#7A3E63',
  },
  chartCard: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#FBDCE9',
    padding: 16,
    marginBottom: 16,
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#FFF3F7',
    paddingBottom: 8,
    marginBottom: 12,
  },
  chartTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#6B3F5E',
  },
  barChartContainer: {
    height: 160,
    justifyContent: 'flex-end',
  },
  barChartRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: '100%',
  },
  barColumn: {
    alignItems: 'center',
    width: `${100 / 7}%`,
  },
  barTrack: {
    width: 14,
    height: 110,
    backgroundColor: '#FFF3F7',
    borderRadius: 99,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 99,
  },
  barLabel: {
    fontSize: 8,
    fontWeight: '700',
    color: '#7A3E63',
    marginTop: 6,
  },
  barValue: {
    fontSize: 8,
    fontWeight: '800',
    color: '#6B3F5E',
    marginTop: 2,
  },
  emptyChartText: {
    fontSize: 11,
    color: '#7A3E63',
    textAlign: 'center',
    fontStyle: 'italic',
    paddingVertical: 20,
  },
  moodList: {
    gap: 10,
  },
  moodProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  moodInfoLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 60,
    gap: 6,
  },
  moodColorIndicator: {
    width: 10,
    height: 10,
    borderRadius: 99,
  },
  moodNameText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B3F5E',
  },
  moodProgressBarBg: {
    flex: 1,
    height: 8,
    backgroundColor: '#FFF3F7',
    borderRadius: 99,
    overflow: 'hidden',
  },
  moodProgressBarFill: {
    height: '100%',
    borderRadius: 99,
  },
  moodPercentageText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#7A3E63',
    width: 30,
    textAlign: 'right',
  },
  symptomsList: {
    gap: 8,
  },
  symptomRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  symptomIndex: {
    width: 16,
    fontSize: 11,
    fontWeight: '700',
    color: '#7A3E63',
  },
  symptomBadge: {
    backgroundColor: '#FFF3F7',
    borderWidth: 1,
    borderColor: '#FBDCE9',
    borderRadius: 99,
    paddingVertical: 4,
    paddingHorizontal: 12,
    marginRight: 10,
  },
  symptomBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#6B3F5E',
  },
  symptomCount: {
    fontSize: 10,
    fontWeight: '700',
    color: '#7A3E63',
  },
  emptySymptoms: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: 12,
  },
  emptyText: {
    fontSize: 11,
    color: '#7A3E63',
    fontStyle: 'italic',
  },
  timelineList: {
    gap: 4,
  },
  timelineItem: {
    flexDirection: 'row',
    minHeight: 48,
  },
  timelineDotLine: {
    width: 20,
    alignItems: 'center',
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 99,
    backgroundColor: '#E17FA0',
    marginTop: 4,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#FBDCE9',
  },
  timelineContent: {
    flex: 1,
    paddingLeft: 8,
    paddingBottom: 10,
  },
  timelineDate: {
    fontSize: 12,
    fontWeight: '800',
    color: '#6B3F5E',
  },
  timelineDur: {
    fontSize: 10,
    fontWeight: '600',
    color: '#C7548A',
    marginTop: 2,
  },
});
