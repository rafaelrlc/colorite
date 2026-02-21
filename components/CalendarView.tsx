import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Alert } from 'react-native';
import { getScoreColor } from '@/utils/colorUtils';
import { DailyResult } from '@/types';
import { useRouter } from 'expo-router';

interface CalendarViewProps {
  history: Record<string, DailyResult>;
  onSelectDay?: (date: string, result: DailyResult) => void;
  onPlayPastGame?: (date: string) => void;
}

const DAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

export function CalendarView({ history, onSelectDay, onPlayPastGame }: CalendarViewProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();
    
    return { daysInMonth, startingDay };
  };

  const { daysInMonth, startingDay } = getDaysInMonth(currentMonth);
  
  const today = new Date().toISOString().split('T')[0];
  
  const navigateMonth = (direction: number) => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() + direction);
    setCurrentMonth(newDate);
  };

  const handleDayPress = (dateStr: string, result: DailyResult | undefined, isFuture: boolean) => {
    if (isFuture) return;
    
    if (result) {
      onSelectDay?.(dateStr, result);
    } else {
      onPlayPastGame?.(dateStr);
    }
  };

  const renderDay = (day: number) => {
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const result = history[dateStr];
    const isToday = dateStr === today;
    const isFuture = dateStr > today;
    
    let backgroundColor = '#2c2c2e';
    let scoreColor = '#48484a';
    
    if (result && !isFuture) {
      scoreColor = getScoreColor(result.averageScore);
      backgroundColor = scoreColor + '25';
    }

    return (
      <TouchableOpacity
        key={day}
        style={[
          styles.dayCell,
          { backgroundColor },
          isToday && styles.todayCell,
          isFuture && styles.futureCell,
        ]}
        onPress={() => handleDayPress(dateStr, result, isFuture)}
        disabled={isFuture}
        activeOpacity={0.7}
      >
        <Text style={[styles.dayNumber, isFuture && styles.futureText]}>
          {day}
        </Text>
        {result && !isFuture && (
          <Text style={[styles.scoreText, { color: scoreColor }]}>
            {Math.round(result.averageScore)}%
          </Text>
        )}
        {!result && !isFuture && (
          <Text style={styles.playIcon}>▸</Text>
        )}
      </TouchableOpacity>
    );
  };

  const renderEmptyDays = (count: number) => {
    return Array.from({ length: count }, (_, i) => (
      <View key={`empty-${i}`} style={styles.dayCell} />
    ));
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigateMonth(-1)} style={styles.navButton}>
          <Text style={styles.navButtonText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.monthTitle}>
          {MONTHS[currentMonth.getMonth()]} {currentMonth.getFullYear()}
        </Text>
        <TouchableOpacity onPress={() => navigateMonth(1)} style={styles.navButton}>
          <Text style={styles.navButtonText}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.weekDays}>
        {DAYS.map((day, i) => (
          <Text key={i} style={styles.weekDay}>{day}</Text>
        ))}
      </View>

      <View style={styles.daysGrid}>
        {renderEmptyDays(startingDay)}
        {Array.from({ length: daysInMonth }, (_, i) => renderDay(i + 1))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1c1c1e',
    borderRadius: 16,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  navButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#2c2c2e',
    borderRadius: 12,
  },
  navButtonText: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '300',
  },
  monthTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
  weekDays: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  weekDay: {
    color: '#8e8e93',
    fontSize: 12,
    fontWeight: '600',
    width: 42,
    textAlign: 'center',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  dayCell: {
    width: 42,
    height: 58,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 3,
    borderRadius: 12,
    backgroundColor: '#2c2c2e',
  },
  todayCell: {
    borderWidth: 2,
    borderColor: '#6366f1',
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
  },
  futureCell: {
    opacity: 0.3,
  },
  dayNumber: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  futureText: {
    color: '#48484a',
  },
  scoreText: {
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 2,
  },
  playIcon: {
    color: '#6366f1',
    fontSize: 16,
    marginTop: 2,
  },
});
