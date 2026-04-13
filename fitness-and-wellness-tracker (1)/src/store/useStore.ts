import { useState, useEffect, useCallback } from 'react';
import { DailyLog, UserProfile, CompletedWorkout, FoodItem, Page } from '../types';
import { format } from 'date-fns';

const DEFAULT_PROFILE: UserProfile = {
  name: 'Alex',
  age: 28,
  weight: 75,
  height: 178,
  weeklyGoal: 4,
  calorieGoal: 2400,
  stepGoal: 10000,
  theme: 'dark',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key);
    if (stored) return JSON.parse(stored);
  } catch {}
  return fallback;
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export function useAppStore() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [profile, setProfileState] = useState<UserProfile>(() =>
    loadFromStorage('apex_profile', DEFAULT_PROFILE)
  );
  const [logs, setLogsState] = useState<DailyLog[]>(() =>
    loadFromStorage('apex_logs', [])
  );
  const [theme, setThemeState] = useState<'dark' | 'light'>(() =>
    loadFromStorage('apex_theme', 'dark')
  );

  useEffect(() => { saveToStorage('apex_profile', profile); }, [profile]);
  useEffect(() => { saveToStorage('apex_logs', logs); }, [logs]);
  useEffect(() => { saveToStorage('apex_theme', theme); }, [theme]);

  const today = format(new Date(), 'yyyy-MM-dd');

  const getTodayLog = useCallback((): DailyLog => {
    return logs.find(l => l.date === today) || { date: today };
  }, [logs, today]);

  const getLogForDate = useCallback((date: string): DailyLog => {
    return logs.find(l => l.date === date) || { date };
  }, [logs]);

  const updateDayLog = useCallback((date: string, updates: Partial<DailyLog>) => {
    setLogsState(prev => {
      const existing = prev.find(l => l.date === date);
      if (existing) {
        return prev.map(l => l.date === date ? { ...l, ...updates } : l);
      }
      return [...prev, { date, ...updates }];
    });
  }, []);

  const updateTodayLog = useCallback((updates: Partial<DailyLog>) => {
    updateDayLog(today, updates);
  }, [today, updateDayLog]);

  const addFoodItem = useCallback((meal: 'breakfast' | 'lunch' | 'dinner' | 'snack', food: FoodItem) => {
    setLogsState(prev => {
      const existing = prev.find(l => l.date === today) || { date: today };
      const updatedMeals = {
        ...existing.meals,
        [meal]: [...(existing.meals?.[meal] || []), food],
      };
      const updatedLog = { ...existing, meals: updatedMeals };
      if (prev.find(l => l.date === today)) {
        return prev.map(l => l.date === today ? updatedLog : l);
      }
      return [...prev, updatedLog];
    });
  }, [today]);

  const removeFoodItem = useCallback((meal: 'breakfast' | 'lunch' | 'dinner' | 'snack', foodId: string) => {
    setLogsState(prev => {
      return prev.map(l => {
        if (l.date !== today) return l;
        const updatedMeals = {
          ...l.meals,
          [meal]: (l.meals?.[meal] || []).filter(f => f.id !== foodId),
        };
        return { ...l, meals: updatedMeals };
      });
    });
  }, [today]);

  const addCompletedWorkout = useCallback((workout: CompletedWorkout) => {
    setLogsState(prev => {
      const existing = prev.find(l => l.date === today) || { date: today };
      const updatedWorkouts = [...(existing.workoutsCompleted || []), workout];
      const updatedLog = { ...existing, workoutsCompleted: updatedWorkouts };
      if (prev.find(l => l.date === today)) {
        return prev.map(l => l.date === today ? updatedLog : l);
      }
      return [...prev, updatedLog];
    });
  }, [today]);

  const updateProfile = useCallback((updates: Partial<UserProfile>) => {
    setProfileState(prev => ({ ...prev, ...updates }));
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState(prev => prev === 'dark' ? 'light' : 'dark');
  }, []);

  const getWeekLogs = useCallback(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = format(d, 'yyyy-MM-dd');
      days.push(getLogForDate(dateStr));
    }
    return days;
  }, [getLogForDate]);

  const getTotalWorkouts = useCallback(() => {
    return logs.reduce((sum, l) => sum + (l.workoutsCompleted?.length || 0), 0);
  }, [logs]);

  const getCurrentStreak = useCallback(() => {
    let streak = 0;
    const d = new Date();
    while (streak < 365) {
      const dateStr = format(d, 'yyyy-MM-dd');
      const log = getLogForDate(dateStr);
      if ((log.workoutsCompleted?.length || 0) > 0 || (log.workoutMinutes || 0) > 0) {
        streak++;
        d.setDate(d.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }, [getLogForDate]);

  const getWeekWorkoutCount = useCallback(() => {
    return getWeekLogs().reduce((sum, l) => sum + (l.workoutsCompleted?.length || 0), 0);
  }, [getWeekLogs]);

  return {
    currentPage, setCurrentPage,
    profile, updateProfile,
    logs, theme, toggleTheme,
    getTodayLog, getLogForDate,
    updateTodayLog, updateDayLog,
    addFoodItem, removeFoodItem,
    addCompletedWorkout,
    getWeekLogs,
    getTotalWorkouts,
    getCurrentStreak,
    getWeekWorkoutCount,
    today,
  };
}
