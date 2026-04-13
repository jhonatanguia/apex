import { useState } from 'react';
import { format, subDays } from 'date-fns';
import { useApp } from '../../context/AppContext';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';
import { Button } from '../ui/Button';
import {
  Flame, Activity, Dumbbell, TrendingUp,
  Footprints, Heart, Moon, Zap, ChevronRight, Check,
  Scale, Sun
} from 'lucide-react';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function HomePage() {
  const { profile, getTodayLog, updateTodayLog, getWeekLogs, getCurrentStreak, getTotalWorkouts, getWeekWorkoutCount, setCurrentPage } = useApp();
  const todayLog = getTodayLog();
  const weekLogs = getWeekLogs();
  const streak = getCurrentStreak();
  const totalWorkouts = getTotalWorkouts();
  const weekWorkouts = getWeekWorkoutCount();

  const [showLogModal, setShowLogModal] = useState(false);
  const [logType, setLogType] = useState<'weight' | 'steps' | 'workout' | 'cardio'>('weight');
  const [logValue, setLogValue] = useState('');

  const totalCaloriesToday = (() => {
    const meals = todayLog.meals || {};
    return ['breakfast', 'lunch', 'dinner', 'snack'].reduce((sum, m) => {
      return sum + ((meals as any)[m] || []).reduce((s: number, f: any) => s + f.calories, 0);
    }, 0);
  })();

  const caloriesBurned = (todayLog.workoutsCompleted || []).reduce((s, w) => s + w.calories, 0) +
    (todayLog.cardioMinutes || 0) * 8;

  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(new Date(), 6 - i);
    return format(d, 'yyyy-MM-dd');
  });

  function handleLog() {
    const val = parseFloat(logValue);
    if (!isNaN(val)) {
      const updates: any = {};
      if (logType === 'weight') updates.weight = val;
      if (logType === 'steps') updates.steps = val;
      if (logType === 'workout') updates.workoutMinutes = val;
      if (logType === 'cardio') updates.cardioMinutes = val;
      updateTodayLog(updates);
    }
    setLogValue('');
    setShowLogModal(false);
  }

  const bodyEnergy = (() => {
    const sleep = todayLog.sleep;
    const stress = todayLog.stress || 5;
    const recovery = todayLog.recovery || 5;
    const exertion = todayLog.exertion || 5;
    if (!sleep) return null;
    const sleepScore = Math.min(100, (sleep.duration / sleep.needed) * 100);
    const stressScore = ((10 - stress) / 10) * 100;
    const recoveryScore = (recovery / 10) * 100;
    const exertionScore = Math.min(100, (10 - exertion / 2) * 10);
    return Math.round((sleepScore * 0.35 + stressScore * 0.2 + recoveryScore * 0.3 + exertionScore * 0.15));
  })();

  const energyColor = bodyEnergy
    ? bodyEnergy >= 75 ? 'text-green-400' : bodyEnergy >= 50 ? 'text-yellow-400' : 'text-red-400'
    : 'text-gray-400';
  const energyBg = bodyEnergy
    ? bodyEnergy >= 75 ? 'green' : bodyEnergy >= 50 ? 'orange' : 'red'
    : 'blue';

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return '☀️ Good Morning';
    if (h < 17) return '🌤️ Good Afternoon';
    return '🌙 Good Evening';
  };

  return (
    <div className="flex flex-col gap-5 pb-6">
      {/* Hero Greeting */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#007BFF] via-[#0056CC] to-[#2C3E50] p-6">
        <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-white/5 -translate-y-8 translate-x-8" />
        <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full bg-white/5 translate-y-6 -translate-x-6" />
        <div className="relative">
          <p className="text-blue-200 text-sm font-medium mb-1">{greeting()}</p>
          <h1 className="text-white text-2xl font-bold mb-1">{profile.name} 👋</h1>
          <p className="text-blue-100 text-sm mb-4">ACHIEVE YOUR PEAK. FIND YOUR MOMENTUM.</p>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-white/20 rounded-full px-3 py-1.5">
              <Flame size={14} className="text-orange-300" />
              <span className="text-white text-xs font-bold">{streak} day streak</span>
            </div>
            <div className="flex items-center gap-1.5 bg-white/20 rounded-full px-3 py-1.5">
              <Dumbbell size={14} className="text-blue-200" />
              <span className="text-white text-xs font-bold">{totalWorkouts} total</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Log Section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-text-primary font-bold text-base">Quick Log Today</h2>
          <span className="text-text-muted text-xs">{format(new Date(), 'EEEE, MMM d')}</span>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {[
            { type: 'weight' as const, icon: Scale, label: 'Weight', value: todayLog.weight, unit: 'kg', color: 'text-purple-400', bg: 'bg-purple-500/10' },
            { type: 'steps' as const, icon: Footprints, label: 'Steps', value: todayLog.steps, unit: '', color: 'text-green-400', bg: 'bg-green-500/10' },
            { type: 'workout' as const, icon: Dumbbell, label: 'Workout', value: todayLog.workoutMinutes, unit: 'min', color: 'text-blue-400', bg: 'bg-blue-500/10' },
            { type: 'cardio' as const, icon: Heart, label: 'Cardio', value: todayLog.cardioMinutes, unit: 'min', color: 'text-red-400', bg: 'bg-red-500/10' },
          ].map(item => (
            <button
              key={item.type}
              onClick={() => { setLogType(item.type); setLogValue(item.value?.toString() || ''); setShowLogModal(true); }}
              className={`${item.bg} rounded-2xl p-3 flex flex-col items-center gap-1.5 border border-white/5 hover:scale-105 transition-all`}
            >
              <item.icon size={18} className={item.color} />
              <span className="text-text-primary font-bold text-xs">{item.value ? `${item.value}${item.unit}` : '—'}</span>
              <span className="text-text-muted text-[10px]">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 7-Day Weekly View */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-text-primary font-bold">This Week</h2>
          <div className="text-xs text-text-muted">Avg: {weekLogs.filter(l => l.steps).length > 0 ? Math.round(weekLogs.reduce((s, l) => s + (l.steps || 0), 0) / Math.max(1, weekLogs.filter(l => l.steps).length)).toLocaleString() : '—'} steps</div>
        </div>
        <div className="grid grid-cols-7 gap-1 mb-4">
          {weekDates.map((date, i) => {
            const log = weekLogs[i];
            const hasWorkout = (log?.workoutsCompleted?.length || 0) > 0 || (log?.workoutMinutes || 0) > 0;
            const isToday = date === format(new Date(), 'yyyy-MM-dd');
            const dayName = DAYS[new Date(date + 'T12:00:00').getDay()];
            return (
              <div key={date} className="flex flex-col items-center gap-1">
                <span className={`text-[10px] font-medium ${isToday ? 'text-[#007BFF]' : 'text-text-muted'}`}>{dayName}</span>
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold transition-all
                  ${isToday ? 'bg-[#007BFF] text-white ring-2 ring-[#007BFF]/50' :
                    hasWorkout ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                    'bg-white/5 text-text-muted'}`}>
                  {hasWorkout ? '✓' : new Date(date + 'T12:00:00').getDate()}
                </div>
                <div className="flex flex-col gap-0.5">
                  {log?.steps && <div className="w-1.5 h-1.5 rounded-full bg-green-400 mx-auto" title="Steps logged" />}
                  {log?.weight && <div className="w-1.5 h-1.5 rounded-full bg-purple-400 mx-auto" title="Weight logged" />}
                </div>
              </div>
            );
          })}
        </div>
        <div className="grid grid-cols-3 gap-3 border-t border-white/5 pt-3">
          <div className="text-center">
            <div className="text-text-primary font-bold text-lg">{weekWorkouts}</div>
            <div className="text-text-muted text-xs">Workouts</div>
          </div>
          <div className="text-center border-x border-white/5">
            <div className="text-text-primary font-bold text-lg">
              {weekLogs.reduce((s, l) => s + (l.cardioMinutes || 0) + (l.workoutMinutes || 0) +
                (l.workoutsCompleted || []).reduce((ws, w) => ws + w.duration, 0), 0)}m
            </div>
            <div className="text-text-muted text-xs">Active Min</div>
          </div>
          <div className="text-center">
            <div className="text-text-primary font-bold text-lg">
              {weekLogs.reduce((s, l) => s + (l.workoutsCompleted || []).reduce((ws, w) => ws + w.calories, 0), 0)}
            </div>
            <div className="text-text-muted text-xs">Cal Burned</div>
          </div>
        </div>
        <div className="mt-3">
          <ProgressBar value={weekWorkouts} max={profile.weeklyGoal} color="blue" label={`Weekly goal: ${weekWorkouts}/${profile.weeklyGoal} workouts`} />
        </div>
      </Card>

      {/* Body Energy */}
      <Card gradient>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-text-primary font-bold">Body Energy</h2>
            <p className="text-text-muted text-xs">Based on sleep, stress & recovery</p>
          </div>
          <div className={`text-3xl font-black ${energyColor}`}>
            {bodyEnergy !== null ? `${bodyEnergy}%` : '—'}
          </div>
        </div>
        {bodyEnergy !== null && (
          <ProgressBar value={bodyEnergy} color={energyBg as any} size="lg" />
        )}
        <div className="grid grid-cols-2 gap-3 mt-4">
          {[
            { label: 'Sleep', icon: Moon, value: todayLog.sleep ? `${todayLog.sleep.duration}h / ${todayLog.sleep.needed}h needed` : 'Not logged', color: 'text-indigo-400' },
            { label: 'Sleep Quality', icon: Sun, value: todayLog.sleep ? `${todayLog.sleep.quality}/10` : 'Not logged', color: 'text-yellow-400' },
            { label: 'Stress Level', icon: Zap, value: todayLog.stress ? `${todayLog.stress}/10` : 'Not logged', color: 'text-red-400' },
            { label: 'Recovery', icon: Heart, value: todayLog.recovery ? `${todayLog.recovery}/10` : 'Not logged', color: 'text-green-400' },
          ].map(item => (
            <div key={item.label} className="flex items-center gap-2 bg-white/5 rounded-xl p-2.5">
              <item.icon size={14} className={item.color} />
              <div>
                <div className="text-text-muted text-[10px]">{item.label}</div>
                <div className="text-text-primary text-xs font-semibold">{item.value}</div>
              </div>
            </div>
          ))}
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="w-full mt-3 text-[#007BFF]"
          onClick={() => setCurrentPage('journal')}
        >
          Log Energy Metrics <ChevronRight size={14} />
        </Button>
      </Card>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="text-center">
          <Flame size={20} className="text-orange-400 mx-auto mb-1" />
          <div className="text-text-primary font-black text-xl">{streak}</div>
          <div className="text-text-muted text-xs">Streak 🔥</div>
        </Card>
        <Card className="text-center">
          <Activity size={20} className="text-blue-400 mx-auto mb-1" />
          <div className="text-text-primary font-black text-xl">{caloriesBurned}</div>
          <div className="text-text-muted text-xs">Cal Burned</div>
        </Card>
        <Card className="text-center">
          <TrendingUp size={20} className="text-green-400 mx-auto mb-1" />
          <div className="text-text-primary font-black text-xl">{totalWorkouts}</div>
          <div className="text-text-muted text-xs">Total WOs</div>
        </Card>
      </div>

      {/* Calorie Overview */}
      <Card>
        <h2 className="text-text-primary font-bold mb-3">Today's Energy</h2>
        <div className="flex items-center justify-between mb-3">
          <div className="text-center">
            <div className="text-2xl font-black text-green-400">{totalCaloriesToday}</div>
            <div className="text-text-muted text-xs">kcal eaten</div>
          </div>
          <div className="flex-1 mx-4">
            <div className="relative">
              <ProgressBar value={totalCaloriesToday} max={profile.calorieGoal} color="green" size="lg" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-[10px] font-bold text-white/80">{Math.round(totalCaloriesToday / profile.calorieGoal * 100)}%</span>
              </div>
            </div>
            <div className="flex justify-between text-[10px] text-text-muted mt-1">
              <span>0</span>
              <span>Goal: {profile.calorieGoal}</span>
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-black text-orange-400">{caloriesBurned}</div>
            <div className="text-text-muted text-xs">kcal burned</div>
          </div>
        </div>
        <div className="text-center py-2 bg-white/5 rounded-xl">
          <span className="text-text-muted text-xs">Net: </span>
          <span className={`font-bold text-sm ${totalCaloriesToday - caloriesBurned > 0 ? 'text-yellow-400' : 'text-green-400'}`}>
            {totalCaloriesToday - caloriesBurned} kcal
          </span>
        </div>
        <Button variant="ghost" size="sm" className="w-full mt-2 text-[#007BFF]" onClick={() => setCurrentPage('journal')}>
          Log Food <ChevronRight size={14} />
        </Button>
      </Card>

      {/* Quick Start Workouts */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-text-primary font-bold">Featured Workouts</h2>
          <button onClick={() => setCurrentPage('workouts')} className="text-[#007BFF] text-xs font-semibold flex items-center gap-1">
            See All <ChevronRight size={12} />
          </button>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {[
            { name: 'Morning HIIT', emoji: '⚡', duration: '25 min', cal: '320 kcal', color: 'from-orange-500/20 to-red-500/10' },
            { name: 'Full Body Blast', emoji: '💥', duration: '45 min', cal: '380 kcal', color: 'from-blue-500/20 to-purple-500/10' },
            { name: 'Core Crusher', emoji: '🔥', duration: '20 min', cal: '180 kcal', color: 'from-green-500/20 to-teal-500/10' },
          ].map(w => (
            <div
              key={w.name}
              onClick={() => setCurrentPage('workouts')}
              className={`flex-shrink-0 w-36 bg-gradient-to-br ${w.color} border border-white/10 rounded-2xl p-4 cursor-pointer hover:scale-105 transition-all`}
            >
              <div className="text-2xl mb-2">{w.emoji}</div>
              <div className="text-text-primary font-bold text-sm mb-1">{w.name}</div>
              <div className="text-text-muted text-[10px]">{w.duration} • {w.cal}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      {(todayLog.workoutsCompleted?.length || 0) > 0 && (
        <Card>
          <h2 className="text-text-primary font-bold mb-3">Recent Activity</h2>
          <div className="flex flex-col gap-2">
            {(todayLog.workoutsCompleted || []).map(w => (
              <div key={w.id} className="flex items-center gap-3 p-2.5 bg-white/5 rounded-xl">
                <div className="w-8 h-8 rounded-lg bg-[#007BFF]/20 flex items-center justify-center">
                  <Check size={14} className="text-[#007BFF]" />
                </div>
                <div className="flex-1">
                  <div className="text-text-primary text-sm font-semibold">{w.name}</div>
                  <div className="text-text-muted text-xs">{w.duration} min • {w.calories} kcal</div>
                </div>
                <div className="text-green-400 text-xs font-bold">Done ✓</div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Log Modal */}
      {showLogModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end justify-center p-4" onClick={() => setShowLogModal(false)}>
          <div className="bg-surface w-full max-w-md rounded-3xl p-6 border border-white/10" onClick={e => e.stopPropagation()}>
            <h3 className="text-text-primary font-bold text-lg mb-4 capitalize">Log {logType}</h3>
            <div className="grid grid-cols-4 gap-2 mb-4">
              {(['weight', 'steps', 'workout', 'cardio'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setLogType(t)}
                  className={`p-2 rounded-xl text-xs font-semibold capitalize transition-all ${logType === t ? 'bg-[#007BFF] text-white' : 'bg-white/10 text-text-muted'}`}
                >
                  {t}
                </button>
              ))}
            </div>
            <input
              type="number"
              value={logValue}
              onChange={e => setLogValue(e.target.value)}
              placeholder={logType === 'weight' ? 'kg' : logType === 'steps' ? 'steps count' : 'minutes'}
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-text-primary text-center text-2xl font-bold focus:outline-none focus:border-[#007BFF] mb-4"
              autoFocus
            />
            <div className="flex gap-3">
              <Button variant="secondary" className="flex-1" onClick={() => setShowLogModal(false)}>Cancel</Button>
              <Button className="flex-1" onClick={handleLog}>Save</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
