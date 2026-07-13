import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, ActivityIndicator, 
  TouchableOpacity, Alert, Platform, TextInput, ScrollView 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  Flower2, LogOut, LayoutDashboard, Calendar as CalendarIcon, 
  MapPin, BarChart2, Settings 
} from 'lucide-react-native';
import { api, authStorage } from '../api';
import { DashboardState, PeriodLog, UserProfile, DailyLog } from '../types';
import AuthScreen from '../components/AuthScreen';
import Onboarding from '../components/Onboarding';
import Dashboard from '../components/Dashboard';
import CalendarView from '../components/CalendarView';
import RestroomLocator from '../components/RestroomLocator';
import InsightsView from '../components/InsightsView';

type Tab = 'dashboard' | 'calendar' | 'restrooms' | 'insights' | 'settings';

export default function App() {
  const [initialized, setInitialized] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');

  // Dashboard state
  const [dashboardState, setDashboardState] = useState<DashboardState | null>(null);
  const [periods, setPeriods] = useState<PeriodLog[]>([]);

  // Local state edit helpers for cycle settings
  const [editCycleLen, setEditCycleLen] = useState('');
  const [editPeriodLen, setEditPeriodLen] = useState('');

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
    const initSession = async () => {
      await authStorage.init();
      const logged = authStorage.isLoggedIn();
      setIsLoggedIn(logged);
      setInitialized(true);
      if (logged) {
        await loadUserData();
      } else {
        setLoading(false);
      }
    };
    initSession();
  }, []);

  const loadUserData = async () => {
    try {
      setLoading(true);
      const dash = await api.getDashboard(todayStr);
      setDashboardState(dash);
      
      if (dash.profile) {
        setEditCycleLen(String(dash.profile.average_cycle_length));
        setEditPeriodLen(String(dash.profile.average_period_length));
      }

      if (dash.has_profile) {
        const pList = await api.getPeriods();
        setPeriods(pList);
      }
    } catch (err) {
      console.error('Failed to load user profile or metrics', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAuthSuccess = async () => {
    setIsLoggedIn(true);
    await loadUserData();
  };

  const handleOnboardingComplete = async (profile: UserProfile) => {
    try {
      setLoading(true);
      await api.saveProfile(profile);
      await loadUserData();
    } catch (err) {
      Alert.alert('Onboarding Failed', 'Failed to save profile details.');
      setLoading(false);
    }
  };

  const handleUpdateLog = async (logData: Omit<DailyLog, 'id' | 'user_id'>) => {
    try {
      await api.saveDailyLog(logData);
      const updatedDash = await api.getDashboard(todayStr);
      setDashboardState(updatedDash);
    } catch (err) {
      console.error('Failed to save daily check-in', err);
    }
  };

  const handleLogPeriodStart = async () => {
    try {
      await api.addPeriod(todayStr, null);
      await loadUserData();
      setActiveTab('calendar');
    } catch (err) {
      console.error('Failed to save period log start', err);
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
    const performDelete = async () => {
      try {
        await api.deletePeriod(id);
        await loadUserData();
      } catch (err) {
        console.error('Failed to delete period entry', err);
      }
    };

    if (Platform.OS === 'web') {
      if (confirm('Are you sure you want to delete this period entry?')) {
        await performDelete();
      }
    } else {
      Alert.alert(
        'Confirm Delete',
        'Are you sure you want to delete this period entry?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete', style: 'destructive', onPress: performDelete }
        ]
      );
    }
  };

  const handleLogout = async () => {
    await api.logout();
    setIsLoggedIn(false);
    setDashboardState(null);
    setPeriods([]);
    setActiveTab('dashboard');
  };

  if (!initialized || (isLoggedIn && loading && !dashboardState)) {
    return (
      <View style={styles.loaderScreen}>
        <Flower2 size={48} color="#E17FA0" style={styles.spinIcon} />
        <Text style={styles.loaderText}>Loading GoDiva...</Text>
      </View>
    );
  }

  // 1. Not Authenticated
  if (!isLoggedIn) {
    return <AuthScreen onAuthSuccess={handleAuthSuccess} />;
  }

  // 2. Authenticated but no Health Profile Setup
  if (dashboardState && !dashboardState.has_profile) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  return (
    <SafeAreaView style={styles.safeContainer}>
      
      {/* Shell Header */}
      <View style={styles.header}>
        <View style={styles.logoRow}>
          <View style={styles.logoIconCircle}>
            <Flower2 size={18} color="#E17FA0" />
          </View>
          <View>
            <Text style={styles.logoText}>GoDiva</Text>
            <Text style={styles.logoTag}>COMPANION</Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          <View style={styles.modeBadge}>
            <Text style={styles.modeBadgeText}>
              {dashboardState?.profile?.profile_type === 'irregular' 
                ? 'Irregular' 
                : 'Regular'
              }
            </Text>
          </View>
          <TouchableOpacity 
            style={styles.logoutBtn}
            onPress={handleLogout}
          >
            <LogOut size={16} color="#7A3E63" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Main content display area */}
      <View style={styles.mainContent}>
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
          <ScrollView contentContainerStyle={styles.settingsScroll}>
            <View style={styles.settingsCard}>
              <View style={styles.settingsHeader}>
                <Settings size={20} color="#6B3F5E" />
                <Text style={styles.settingsTitle}>App Settings</Text>
              </View>
              <Text style={styles.settingsSubtitle}>Configure your average cycle targets or change your irregular health profiles.</Text>

              <View style={styles.settingsDivider} />

              <View style={styles.settingsBody}>
                <Text style={styles.settingsLabel}>Average Cycle Length (days)</Text>
                <TextInput
                  style={styles.settingsInput}
                  keyboardType="numeric"
                  value={editCycleLen}
                  onChangeText={setEditCycleLen}
                  onBlur={async () => {
                    const val = Math.max(20, Math.min(45, parseInt(editCycleLen) || 28));
                    setEditCycleLen(String(val));
                    await api.saveProfile({ ...dashboardState.profile!, average_cycle_length: val });
                    await loadUserData();
                  }}
                />

                <Text style={styles.settingsLabel}>Average Period Length (days)</Text>
                <TextInput
                  style={styles.settingsInput}
                  keyboardType="numeric"
                  value={editPeriodLen}
                  onChangeText={setEditPeriodLen}
                  onBlur={async () => {
                    const val = Math.max(2, Math.min(10, parseInt(editPeriodLen) || 5));
                    setEditPeriodLen(String(val));
                    await api.saveProfile({ ...dashboardState.profile!, average_period_length: val });
                    await loadUserData();
                  }}
                />

                <Text style={styles.settingsLabel}>Health Profile Selection</Text>
                <View style={styles.toggleRow}>
                  <TouchableOpacity
                    style={[styles.toggleBtn, dashboardState.profile.profile_type === 'regular' && styles.toggleBtnActive]}
                    onPress={async () => {
                      await api.saveProfile({ ...dashboardState.profile!, profile_type: 'regular' });
                      await loadUserData();
                    }}
                  >
                    <Text style={[styles.toggleBtnText, dashboardState.profile.profile_type === 'regular' && styles.toggleBtnTextActive]}>
                      Regular Cycle
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.toggleBtn, dashboardState.profile.profile_type === 'irregular' && styles.toggleBtnActive]}
                    onPress={async () => {
                      await api.saveProfile({ ...dashboardState.profile!, profile_type: 'irregular' });
                      await loadUserData();
                    }}
                  >
                    <Text style={[styles.toggleBtnText, dashboardState.profile.profile_type === 'irregular' && styles.toggleBtnTextActive]}>
                      Irregular / PCOS
                    </Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.disclaimerText}>
                  Choosing Irregular/PCOS mode updates dashboard structures, disables rigid prediction bars, and schedules lightweight nutrition and active movements.
                </Text>
              </View>

              <View style={styles.settingsDivider} />

              <View style={styles.dangerZone}>
                <Text style={styles.dangerHeading}>Danger Zone</Text>
                <TouchableOpacity style={styles.btnDanger} onPress={handleLogout}>
                  <Text style={styles.btnDangerText}>Log Out Session</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        )}
      </View>

      {/* Bottom Tab Bar Navigation */}
      <View style={styles.tabBar}>
        <TouchableOpacity 
          style={[styles.tabItem, activeTab === 'dashboard' && styles.tabItemActive]}
          onPress={() => setActiveTab('dashboard')}
        >
          <LayoutDashboard size={18} color={activeTab === 'dashboard' ? '#E17FA0' : '#7A3E63'} />
          <Text style={[styles.tabLabel, activeTab === 'dashboard' && styles.tabLabelActive]}>Today</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.tabItem, activeTab === 'calendar' && styles.tabItemActive]}
          onPress={() => setActiveTab('calendar')}
        >
          <CalendarIcon size={18} color={activeTab === 'calendar' ? '#E17FA0' : '#7A3E63'} />
          <Text style={[styles.tabLabel, activeTab === 'calendar' && styles.tabLabelActive]}>Calendar</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.tabItem, activeTab === 'restrooms' && styles.tabItemActive]}
          onPress={() => setActiveTab('restrooms')}
        >
          <MapPin size={18} color={activeTab === 'restrooms' ? '#E17FA0' : '#7A3E63'} />
          <Text style={[styles.tabLabel, activeTab === 'restrooms' && styles.tabLabelActive]}>Map</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.tabItem, activeTab === 'insights' && styles.tabItemActive]}
          onPress={() => setActiveTab('insights')}
        >
          <BarChart2 size={18} color={activeTab === 'insights' ? '#E17FA0' : '#7A3E63'} />
          <Text style={[styles.tabLabel, activeTab === 'insights' && styles.tabLabelActive]}>Insights</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.tabItem, activeTab === 'settings' && styles.tabItemActive]}
          onPress={() => setActiveTab('settings')}
        >
          <Settings size={18} color={activeTab === 'settings' ? '#E17FA0' : '#7A3E63'} />
          <Text style={[styles.tabLabel, activeTab === 'settings' && styles.tabLabelActive]}>Settings</Text>
        </TouchableOpacity>
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loaderScreen: {
    flex: 1,
    backgroundColor: '#FFF3F7',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  loaderText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#6B3F5E',
  },
  spinIcon: {
    // Simple pulse behavior
  },
  safeContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
    paddingTop: Platform.OS === 'android' ? 30 : 0,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1.5,
    borderBottomColor: '#FBDCE9',
    backgroundColor: '#ffffff',
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#FFF3F7',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FBDCE9',
  },
  logoText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#6B3F5E',
  },
  logoTag: {
    fontSize: 8,
    fontWeight: '700',
    color: '#A94A72',
    letterSpacing: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  modeBadge: {
    backgroundColor: '#FFF3F7',
    borderRadius: 99,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#FBDCE9',
  },
  modeBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#C7548A',
  },
  logoutBtn: {
    padding: 6,
    borderWidth: 1,
    borderColor: '#FBDCE9',
    borderRadius: 10,
  },
  mainContent: {
    flex: 1,
    backgroundColor: '#FFF3F7',
  },
  settingsScroll: {
    padding: 16,
  },
  settingsCard: {
    backgroundColor: '#ffffff',
    borderRadius: 32,
    borderWidth: 1.5,
    borderColor: '#FBDCE9',
    padding: 20,
    marginBottom: 24,
  },
  settingsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  settingsTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#6B3F5E',
  },
  settingsSubtitle: {
    fontSize: 11,
    color: '#7A3E63',
    lineHeight: 15,
  },
  settingsDivider: {
    height: 1,
    backgroundColor: '#FFF3F7',
    marginVertical: 16,
  },
  settingsBody: {
    gap: 10,
  },
  settingsLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B3F5E',
  },
  settingsInput: {
    backgroundColor: '#FFF3F7',
    borderWidth: 1,
    borderColor: '#FBDCE9',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    fontSize: 14,
    color: '#6B3F5E',
    fontWeight: '700',
    marginBottom: 8,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 12,
    marginVertical: 4,
  },
  toggleBtn: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#FBDCE9',
    borderRadius: 14,
    paddingVertical: 10,
    alignItems: 'center',
  },
  toggleBtnActive: {
    backgroundColor: '#FFF3F7',
    borderColor: '#E17FA0',
  },
  toggleBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#7A3E63',
  },
  toggleBtnTextActive: {
    color: '#6B3F5E',
  },
  disclaimerText: {
    fontSize: 9,
    fontWeight: '600',
    color: '#A94A72',
    lineHeight: 13,
    marginTop: 4,
  },
  dangerZone: {
    gap: 8,
  },
  dangerHeading: {
    fontSize: 12,
    fontWeight: '800',
    color: '#C53030',
  },
  btnDanger: {
    backgroundColor: '#FFF5F5',
    borderColor: '#FED7D7',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  btnDangerText: {
    color: '#C53030',
    fontSize: 11,
    fontWeight: '800',
  },
  tabBar: {
    flexDirection: 'row',
    height: Platform.OS === 'ios' ? 64 : 56,
    borderTopWidth: 1.5,
    borderTopColor: '#FBDCE9',
    backgroundColor: '#ffffff',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: Platform.OS === 'ios' ? 12 : 6,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    gap: 2,
  },
  tabItemActive: {
    // Add micro-styles if needed
  },
  tabLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: '#7A3E63',
  },
  tabLabelActive: {
    color: '#E17FA0',
  },
});
