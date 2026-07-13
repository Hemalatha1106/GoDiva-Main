import React, { useState } from 'react';
import { 
  StyleSheet, Text, View, ScrollView, TouchableOpacity, 
  Modal, TextInput, Platform 
} from 'react-native';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, Trash2, Eye, EyeOff } from 'lucide-react-native';
import { PeriodLog, UserProfile } from '../types';

interface CalendarViewProps {
  profile: UserProfile;
  periods: PeriodLog[];
  onAddPeriod: (start: string, end: string | null) => Promise<void>;
  onDeletePeriod: (id: number) => Promise<void>;
}

export default function CalendarView({ profile, periods, onAddPeriod, onDeletePeriod }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showOvulation, setShowOvulation] = useState(true);
  const [showAddLog, setShowAddLog] = useState(false);

  // Form states
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState('');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const getDaysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
  const getFirstDayOfMonth = (y: number, m: number) => new Date(y, m, 1).getDay();

  const daysInMonth = getDaysInMonth(year, month);
  const firstDayIndex = getFirstDayOfMonth(year, month);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleAddLogSubmit = async () => {
    if (!startDate) return;
    await onAddPeriod(startDate, endDate || null);
    setShowAddLog(false);
    setStartDate(new Date().toISOString().split('T')[0]);
    setEndDate('');
  };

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
        if (checkDt.toDateString() === s.toDateString() || checkDt >= s) {
          const maxOngoing = new Date(s);
          maxOngoing.setDate(s.getDate() + profile.average_period_length - 1);
          if (checkDt <= maxOngoing) {
            return { status: 'period', isPrediction: false };
          }
        }
      }
    }

    // 2. Predictions
    if (profile.profile_type === 'regular' && periods.length > 0) {
      const sorted = [...periods].sort((a, b) => new Date(b.start_date).getTime() - new Date(a.start_date).getTime());
      const latestStart = new Date(sorted[0].start_date);
      
      const diffTime = checkDt.getTime() - latestStart.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays > 0) {
        const cycleLen = profile.average_cycle_length;
        const periodLen = profile.average_period_length;
        const cycleDay = (diffDays % cycleLen) + 1;
        
        if (cycleDay <= periodLen) {
          return { status: 'period', isPrediction: true };
        }
        
        const ovulationMid = cycleLen - 14;
        const ovulationStart = Math.max(periodLen + 1, ovulationMid - 2);
        const ovulationEnd = ovulationStart + 4;
        
        if (showOvulation && cycleDay >= ovulationStart && cycleDay <= ovulationEnd) {
          return { status: 'ovulation', isPrediction: true };
        }
      }
    }

    return { status: 'normal', isPrediction: false };
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const weekdayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Cells construction
  const cells = [];
  for (let i = 0; i < firstDayIndex; i++) {
    cells.push(<View key={`empty-${i}`} style={styles.calendarDayCellEmpty} />);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const formattedMonth = String(month + 1).padStart(2, '0');
    const formattedDay = String(day).padStart(2, '0');
    const dateStr = `${year}-${formattedMonth}-${formattedDay}`;
    const { status, isPrediction } = checkDateStatus(dateStr);

    let cellStyle: any = [styles.calendarDayCell];
    let textStyle: any = [styles.calendarDayText];

    if (status === 'period') {
      if (isPrediction) {
        cellStyle.push(styles.cellPrediction);
        textStyle.push(styles.textPrediction);
      } else {
        cellStyle.push(styles.cellPeriod);
        textStyle.push(styles.textPeriod);
      }
    } else if (status === 'ovulation') {
      cellStyle.push(styles.cellOvulation);
      textStyle.push(styles.textOvulation);
    }

    cells.push(
      <TouchableOpacity 
        key={`day-${day}`} 
        style={cellStyle}
        onPress={() => {
          setStartDate(dateStr);
          setShowAddLog(true);
        }}
      >
        <Text style={textStyle}>{day}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      
      {/* Header controls */}
      <View style={styles.header}>
        <View style={styles.titleWrapper}>
          <CalendarIcon size={18} color="#C7548A" />
          <Text style={styles.title}>Cycle Calendar</Text>
        </View>
        
        <View style={styles.headerBtns}>
          <TouchableOpacity
            style={styles.toggleBtn}
            onPress={() => setShowOvulation(!showOvulation)}
          >
            <Text style={styles.toggleBtnText}>
              {showOvulation ? 'Hide Ovulation' : 'Show Ovulation'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => setShowAddLog(true)}
          >
            <Plus size={14} color="#fff" />
            <Text style={styles.addBtnText}>Add Log</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Calendar Card */}
      <View style={styles.calendarCard}>
        
        {/* Month header navigation */}
        <View style={styles.monthNav}>
          <Text style={styles.monthLabel}>{monthNames[month]} {year}</Text>
          <View style={styles.navArrows}>
            <TouchableOpacity onPress={handlePrevMonth} style={styles.arrowBtn}>
              <ChevronLeft size={18} color="#6B3F5E" />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleNextMonth} style={styles.arrowBtn}>
              <ChevronRight size={18} color="#6B3F5E" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Weekdays Row */}
        <View style={styles.weekdaysRow}>
          {weekdayNames.map((name) => (
            <Text key={name} style={styles.weekdayText}>{name}</Text>
          ))}
        </View>

        {/* Days grid */}
        <View style={styles.daysGrid}>
          {cells}
        </View>

        {/* Legend */}
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#E17FA0' }]} />
            <Text style={styles.legendText}>Logged Period</Text>
          </View>
          {profile.profile_type === 'regular' && (
            <>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { borderColor: '#E17FA0', borderWidth: 1.5, borderStyle: 'dashed', backgroundColor: '#FFF3F7' }]} />
                <Text style={styles.legendText}>Predicted</Text>
              </View>
              {showOvulation && (
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#F0E6FB', borderColor: '#C79EE8', borderWidth: 1 }]} />
                  <Text style={styles.legendText}>Ovulation</Text>
                </View>
              )}
            </>
          )}
        </View>

      </View>

      {/* History panel */}
      <View style={styles.historyCard}>
        <Text style={styles.historyHeading}>Period Logs</Text>
        
        {periods.length === 0 ? (
          <View style={styles.emptyHistory}>
            <Text style={styles.emptyText}>No periods logged yet.</Text>
            <Text style={styles.emptySubtext}>Onboarding start date will be used for predictions.</Text>
          </View>
        ) : (
          <View style={styles.logsList}>
            {periods.map((log) => {
              const startF = new Date(log.start_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
              const endF = log.end_date 
                ? new Date(log.end_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
                : 'Ongoing';
              
              const durationText = log.end_date 
                ? `${Math.floor((new Date(log.end_date).getTime() - new Date(log.start_date).getTime()) / (86400000)) + 1} days` 
                : 'Currently active';

              return (
                <View key={log.id} style={styles.logItem}>
                  <View>
                    <Text style={styles.logDates}>{startF} - {endF}</Text>
                    <Text style={styles.logDuration}>{durationText}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => log.id && onDeletePeriod(log.id)}
                  >
                    <Trash2 size={16} color="#7A3E63" />
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}
      </View>

      {/* Add Log Modal */}
      <Modal
        visible={showAddLog}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddLog(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Log Period Dates</Text>
              <TouchableOpacity onPress={() => setShowAddLog(false)}>
                <ChevronRight size={20} color="#6b7280" style={{ transform: [{ rotate: '90deg' }] }} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Start Date (YYYY-MM-DD)</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="YYYY-MM-DD"
                  value={startDate}
                  onChangeText={setStartDate}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>End Date (Optional, YYYY-MM-DD)</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Leave empty if ongoing"
                  value={endDate}
                  onChangeText={setEndDate}
                />
              </View>

              <TouchableOpacity 
                style={styles.saveBtn}
                onPress={handleAddLogSubmit}
              >
                <Text style={styles.saveBtnText}>Save Period Log</Text>
              </TouchableOpacity>
            </View>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    flexWrap: 'wrap',
    gap: 8,
  },
  titleWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: '#6B3F5E',
  },
  headerBtns: {
    flexDirection: 'row',
    gap: 8,
  },
  toggleBtn: {
    borderWidth: 1.5,
    borderColor: '#FBDCE9',
    borderRadius: 12,
    paddingVertical: 6,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  toggleBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#7A3E63',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E17FA0',
    borderRadius: 12,
    paddingVertical: 6,
    paddingHorizontal: 12,
    gap: 4,
  },
  addBtnText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '800',
  },
  calendarCard: {
    backgroundColor: '#ffffff',
    borderRadius: 32,
    borderWidth: 1.5,
    borderColor: '#FBDCE9',
    padding: 16,
    marginBottom: 16,
  },
  monthNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  monthLabel: {
    fontSize: 15,
    fontWeight: '800',
    color: '#6B3F5E',
  },
  navArrows: {
    flexDirection: 'row',
    gap: 4,
  },
  arrowBtn: {
    padding: 6,
  },
  weekdaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  weekdayText: {
    width: '14.28%',
    textAlign: 'center',
    fontSize: 10,
    fontWeight: '800',
    color: '#C7548A',
    textTransform: 'uppercase',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  calendarDayCell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 99,
    marginVertical: 2,
  },
  calendarDayCellEmpty: {
    width: '14.28%',
    aspectRatio: 1,
  },
  calendarDayText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B3F5E',
  },
  cellPeriod: {
    backgroundColor: '#E17FA0',
  },
  textPeriod: {
    color: '#fff',
  },
  cellPrediction: {
    borderWidth: 1.5,
    borderColor: '#E17FA0',
    borderStyle: 'dashed',
    backgroundColor: '#FFF3F7',
  },
  textPrediction: {
    color: '#C7548A',
  },
  cellOvulation: {
    backgroundColor: '#F0E6FB',
    borderColor: '#C79EE8',
    borderWidth: 1,
  },
  textOvulation: {
    color: '#8A58B9',
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
    borderTopWidth: 1,
    borderTopColor: '#FFF3F7',
    paddingTop: 12,
    marginTop: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 99,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#7A3E63',
  },
  historyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 32,
    borderWidth: 1.5,
    borderColor: '#FBDCE9',
    padding: 20,
  },
  historyHeading: {
    fontSize: 14,
    fontWeight: '800',
    color: '#6B3F5E',
    marginBottom: 16,
  },
  emptyHistory: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  emptyText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#7A3E63',
  },
  emptySubtext: {
    fontSize: 10,
    color: '#A94A72',
    textAlign: 'center',
    marginTop: 4,
  },
  logsList: {
    gap: 10,
  },
  logItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF3F7',
    borderWidth: 1,
    borderColor: '#FBDCE9',
    borderRadius: 16,
    padding: 12,
  },
  logDates: {
    fontSize: 12,
    fontWeight: '800',
    color: '#6B3F5E',
  },
  logDuration: {
    fontSize: 10,
    fontWeight: '600',
    color: '#C7548A',
    marginTop: 2,
  },
  deleteBtn: {
    padding: 6,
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
    fontSize: 16,
    fontWeight: '800',
    color: '#6B3F5E',
  },
  modalBody: {
    gap: 16,
  },
  inputContainer: {
    gap: 6,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#7A3E63',
  },
  textInput: {
    backgroundColor: '#FFF3F7',
    borderWidth: 1,
    borderColor: '#FBDCE9',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#6B3F5E',
    fontWeight: '700',
  },
  saveBtn: {
    backgroundColor: '#E17FA0',
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '800',
  },
});
