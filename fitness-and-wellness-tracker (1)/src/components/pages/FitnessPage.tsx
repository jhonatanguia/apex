import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { ProgressBar } from '../ui/ProgressBar';
import { format, subDays, subMonths } from 'date-fns';
import {
  TrendingUp, Award, Trophy, Calendar, Clock, Flame,
  Dumbbell, Heart, Target, Sparkles, ChevronRight, Star
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, LineChart, Line, Legend, ComposedChart
} from 'recharts';

interface Achievement {
  id: string; name: string; emoji: string; description: string; unlocked: boolean; threshold: number; current: number;
}

function getAchievements(totalWorkouts: number, streak: number, totalMinutes: number): Achievement[] {
  return [
    { id: 'first', name: 'First Rep', emoji: '🎯', description: 'Complete your first workout', unlocked: totalWorkouts >= 1, threshold: 1, current: totalWorkouts },
    { id: 'week1', name: 'Week Warrior', emoji: '⚔️', description: 'Complete 7 workouts', unlocked: totalWorkouts >= 7, threshold: 7, current: totalWorkouts },
    { id: 'month1', name: 'Monthly Grind', emoji: '📅', description: 'Complete 30 workouts', unlocked: totalWorkouts >= 30, threshold: 30, current: totalWorkouts },
    { id: 'streak3', name: '3-Day Streak', emoji: '🔥', description: '3 days in a row', unlocked: streak >= 3, threshold: 3, current: streak },
    { id: 'streak7', name: 'Unstoppable', emoji: '⚡', description: '7-day streak', unlocked: streak >= 7, threshold: 7, current: streak },
    { id: 'streak30', name: 'Apex Legend', emoji: '👑', description: '30-day streak', unlocked: streak >= 30, threshold: 30, current: streak },
    { id: 'min60', name: 'Hour of Power', emoji: '⏱️', description: '60 total active minutes', unlocked: totalMinutes >= 60, threshold: 60, current: totalMinutes },
    { id: 'min300', name: 'Grind Mode', emoji: '💎', description: '300 total active minutes', unlocked: totalMinutes >= 300, threshold: 300, current: totalMinutes },
    { id: 'strong', name: 'Iron Will', emoji: '🏋️', description: '10 strength workouts', unlocked: false, threshold: 10, current: 0 },
  ];
}

export function FitnessPage() {
  const { logs, getTotalWorkouts, getCurrentStreak, getWeekLogs, getLogForDate, profile } = useApp();
  const [activeTab, setActiveTab] = useState<'overview' | 'achievements' | 'analytics'>('overview');

  const totalWorkouts = getTotalWorkouts();
  const streak = getCurrentStreak();
  const weekLogs = getWeekLogs();

  const totalMinutes = logs.reduce((s, l) =>
    s + (l.workoutMinutes || 0) + (l.cardioMinutes || 0) + (l.workoutsCompleted || []).reduce((ws, w) => ws + w.duration, 0), 0
  );
  const totalCaloriesBurned = logs.reduce((s, l) =>
    s + (l.workoutsCompleted || []).reduce((ws, w) => ws + w.calories, 0) + (l.cardioMinutes || 0) * 8, 0
  );

  const achievements = getAchievements(totalWorkouts, streak, totalMinutes);
  const unlockedCount = achievements.filter(a => a.unlocked).length;

  // Past 30 days data
  const thirtyDayData = Array.from({ length: 30 }, (_, i) => {
    const d = subDays(new Date(), 29 - i);
    const log = getLogForDate(format(d, 'yyyy-MM-dd'));
    const exertion = log.exertion || 0;
    const recovery = log.recovery || 0;
    const workouts = (log.workoutsCompleted || []).length;
    const duration = (log.workoutsCompleted || []).reduce((s, w) => s + w.duration, 0) + (log.workoutMinutes || 0);
    return {
      day: format(d, 'd'),
      date: format(d, 'MMM d'),
      exertion,
      recovery,
      workouts,
      duration,
      calories: (log.workoutsCompleted || []).reduce((s, w) => s + w.calories, 0),
    };
  });

  // Weekly summary
  const weekSummary = Array.from({ length: 4 }, (_, week) => {
    const data = Array.from({ length: 7 }, (_, d) => {
      const dayOffset = (3 - week) * 7 + (6 - d);
      const log = getLogForDate(format(subDays(new Date(), dayOffset), 'yyyy-MM-dd'));
      return {
        workouts: (log.workoutsCompleted || []).length,
        duration: (log.workoutsCompleted || []).reduce((s, w) => s + w.duration, 0) + (log.workoutMinutes || 0),
        calories: (log.workoutsCompleted || []).reduce((s, w) => s + w.calories, 0),
      };
    });
    const weekStart = subDays(new Date(), (3 - week) * 7 + 6);
    return {
      week: `W${week + 1}`,
      label: format(weekStart, 'MMM d'),
      workouts: data.reduce((s, d) => s + d.workouts, 0),
      duration: data.reduce((s, d) => s + d.duration, 0),
      calories: data.reduce((s, d) => s + d.calories, 0),
    };
  });

  // TSB (Training Stress Balance) data
  const tsbData = thirtyDayData.map((d, i) => {
    const ctl = thirtyDayData.slice(0, i + 1).reduce((s, day) => s + day.exertion, 0) / Math.max(1, i + 1) * 42;
    const atl = thirtyDayData.slice(Math.max(0, i - 7), i + 1).reduce((s, day) => s + day.exertion, 0) / Math.max(1, Math.min(7, i + 1)) * 7;
    return {
      day: d.day,
      CTL: Math.round(ctl),
      ATL: Math.round(atl),
      TSB: Math.round(ctl - atl),
    };
  }).slice(-14);

  // Recent workouts
  const recentWorkouts = logs
    .flatMap(l => (l.workoutsCompleted || []).map(w => ({ ...w, logDate: l.date })))
    .sort((a, b) => b.logDate.localeCompare(a.logDate))
    .slice(0, 5);

  const weekHours = weekLogs.reduce((s, l) =>
    s + (l.workoutsCompleted || []).reduce((ws, w) => ws + w.duration, 0) + (l.workoutMinutes || 0), 0
  ) / 60;

  const monthStart = subMonths(new Date(), 1);
  const monthLogs = logs.filter(l => new Date(l.date) >= monthStart);
  const monthHours = monthLogs.reduce((s, l) =>
    s + (l.workoutsCompleted || []).reduce((ws, w) => ws + w.duration, 0) + (l.workoutMinutes || 0), 0
  ) / 60;

  return (
    <div className="flex flex-col gap-4 pb-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#2C3E50] to-[#007BFF]/40 p-5">
        <h1 className="text-white font-black text-xl mb-1">Fitness Analytics</h1>
        <p className="text-white/60 text-xs mb-4">Your performance at a glance</p>
        <div className="grid grid-cols-4 gap-2">
          {[
            { label: 'Streak', value: streak, unit: 'd', emoji: '🔥' },
            { label: 'Workouts', value: totalWorkouts, unit: '', emoji: '💪' },
            { label: 'Hours', value: Math.round(totalMinutes / 60 * 10) / 10, unit: 'h', emoji: '⏱️' },
            { label: 'Cal', value: totalCaloriesBurned, unit: '', emoji: '🔥' },
          ].map(s => (
            <div key={s.label} className="bg-white/10 rounded-xl p-2 text-center">
              <div className="text-xs">{s.emoji}</div>
              <div className="text-white font-black text-base">{s.value}{s.unit}</div>
              <div className="text-white/60 text-[10px]">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 bg-surface rounded-2xl p-1">
        {(['overview', 'achievements', 'analytics'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 rounded-xl text-xs font-semibold capitalize transition-all ${
              activeTab === tab ? 'bg-[#007BFF] text-white' : 'text-text-muted'
            }`}
          >
            {tab === 'overview' ? '📊 Overview' : tab === 'achievements' ? '🏆 Badges' : '📈 Analytics'}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Card className="text-center">
              <Clock size={18} className="text-[#007BFF] mx-auto mb-1" />
              <div className="text-text-primary font-black text-xl">{weekHours.toFixed(1)}h</div>
              <div className="text-text-muted text-xs">This week</div>
            </Card>
            <Card className="text-center">
              <Calendar size={18} className="text-green-400 mx-auto mb-1" />
              <div className="text-text-primary font-black text-xl">{monthHours.toFixed(1)}h</div>
              <div className="text-text-muted text-xs">Past 30 days</div>
            </Card>
          </div>

          {/* Monthly Recap */}
          <Card>
            <h3 className="text-text-primary font-bold mb-1">Monthly Recap</h3>
            <p className="text-text-muted text-xs mb-3">Past 30 days performance</p>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Workouts', value: monthLogs.reduce((s, l) => s + (l.workoutsCompleted || []).length, 0), icon: Dumbbell, color: 'text-[#007BFF]' },
                { label: 'Active Hours', value: monthHours.toFixed(1) + 'h', icon: Clock, color: 'text-green-400' },
                { label: 'Calories', value: monthLogs.reduce((s, l) => s + (l.workoutsCompleted || []).reduce((ws, w) => ws + w.calories, 0), 0), icon: Flame, color: 'text-orange-400' },
              ].map(m => (
                <div key={m.label} className="bg-white/5 rounded-xl p-3 text-center">
                  <m.icon size={16} className={`${m.color} mx-auto mb-1`} />
                  <div className="text-text-primary font-bold text-base">{m.value}</div>
                  <div className="text-text-muted text-[10px]">{m.label}</div>
                </div>
              ))}
            </div>
          </Card>

          {/* Weekly Hours Chart */}
          <Card>
            <h3 className="text-text-primary font-bold mb-1">Weekly Volume</h3>
            <p className="text-text-muted text-xs mb-3">Workout hours per week</p>
            <ResponsiveContainer width="100%" height={150}>
              <BarChart data={weekSummary}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="week" tick={{ fill: '#95A5A6', fontSize: 11 }} />
                <YAxis tick={{ fill: '#95A5A6', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#1a2332', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }} />
                <Bar dataKey="duration" fill="#007BFF" radius={[6, 6, 0, 0]} name="Minutes" />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          {/* Recent Workouts */}
          <Card>
            <h3 className="text-text-primary font-bold mb-3">Recent Sessions</h3>
            {recentWorkouts.length === 0 ? (
              <p className="text-text-muted text-sm text-center py-4">No workouts yet. Start your first session!</p>
            ) : (
              <div className="flex flex-col gap-2">
                {recentWorkouts.map((w, i) => (
                  <div key={i} className="flex items-center gap-3 p-2.5 bg-white/5 rounded-xl">
                    <div className="w-9 h-9 rounded-xl bg-[#007BFF]/20 flex items-center justify-center text-[#007BFF] font-bold text-xs">
                      {w.name.slice(0, 2)}
                    </div>
                    <div className="flex-1">
                      <div className="text-text-primary font-semibold text-sm">{w.name}</div>
                      <div className="text-text-muted text-xs">{w.logDate} • {w.duration}min • {w.calories}kcal</div>
                    </div>
                    <Badge variant="blue" size="sm">{w.category}</Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}

      {/* ACHIEVEMENTS */}
      {activeTab === 'achievements' && (
        <>
          <Card gradient>
            <div className="flex items-center gap-3">
              <Trophy size={24} className="text-yellow-400" />
              <div>
                <div className="text-text-primary font-bold">{unlockedCount} of {achievements.length} Badges</div>
                <div className="text-text-muted text-xs">Keep pushing to unlock more!</div>
              </div>
            </div>
            <ProgressBar value={unlockedCount} max={achievements.length} color="orange" size="md" className="mt-3" />
          </Card>
          <div className="grid grid-cols-3 gap-2">
            {achievements.map(a => (
              <div
                key={a.id}
                className={`rounded-2xl p-3 text-center border transition-all ${
                  a.unlocked
                    ? 'bg-gradient-to-br from-[#007BFF]/20 to-purple-500/10 border-[#007BFF]/30'
                    : 'bg-white/5 border-white/5 opacity-50'
                }`}
              >
                <div className={`text-2xl mb-1 ${a.unlocked ? '' : 'grayscale'}`}>{a.emoji}</div>
                <div className="text-text-primary text-xs font-bold mb-0.5">{a.name}</div>
                <div className="text-text-muted text-[9px] mb-1">{a.description}</div>
                {!a.unlocked && (
                  <ProgressBar value={Math.min(a.current, a.threshold)} max={a.threshold} size="sm" color="blue" />
                )}
                {a.unlocked && <div className="text-green-400 text-[10px] font-bold">✓ Unlocked</div>}
              </div>
            ))}
          </div>
        </>
      )}

      {/* ANALYTICS */}
      {activeTab === 'analytics' && (
        <>
          {/* Recovery vs Exertion */}
          <Card>
            <h3 className="text-text-primary font-bold mb-1">Recovery vs Exertion</h3>
            <p className="text-text-muted text-xs mb-3">30-day trend analysis</p>
            <ResponsiveContainer width="100%" height={180}>
              <ComposedChart data={thirtyDayData.filter((_, i) => i % 3 === 0)}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="day" tick={{ fill: '#95A5A6', fontSize: 10 }} />
                <YAxis domain={[0, 10]} tick={{ fill: '#95A5A6', fontSize: 10 }} />
                <Tooltip contentStyle={{ background: '#1a2332', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }} />
                <Legend wrapperStyle={{ color: '#95A5A6', fontSize: 10 }} />
                <Area type="monotone" dataKey="recovery" fill="#22c55e" fillOpacity={0.2} stroke="#22c55e" strokeWidth={2} name="Recovery" />
                <Line type="monotone" dataKey="exertion" stroke="#f97316" strokeWidth={2} dot={false} name="Exertion" />
              </ComposedChart>
            </ResponsiveContainer>
          </Card>

          {/* Training Load / TSB */}
          <Card>
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp size={14} className="text-[#007BFF]" />
              <h3 className="text-text-primary font-bold">Training Load (TSB)</h3>
            </div>
            <p className="text-text-muted text-xs mb-3">CTL = Fitness, ATL = Fatigue, TSB = Form</p>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={tsbData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="day" tick={{ fill: '#95A5A6', fontSize: 10 }} />
                <YAxis tick={{ fill: '#95A5A6', fontSize: 10 }} />
                <Tooltip contentStyle={{ background: '#1a2332', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }} />
                <Legend wrapperStyle={{ color: '#95A5A6', fontSize: 10 }} />
                <Line type="monotone" dataKey="CTL" stroke="#007BFF" strokeWidth={2} dot={false} name="Fitness (CTL)" />
                <Line type="monotone" dataKey="ATL" stroke="#f97316" strokeWidth={2} dot={false} name="Fatigue (ATL)" />
                <Line type="monotone" dataKey="TSB" stroke="#22c55e" strokeWidth={2} dot={false} name="Form (TSB)" />
              </LineChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-3 gap-2 mt-3">
              {[
                { label: 'Fitness', value: tsbData[tsbData.length - 1]?.CTL || 0, color: 'text-[#007BFF]', desc: 'CTL' },
                { label: 'Fatigue', value: tsbData[tsbData.length - 1]?.ATL || 0, color: 'text-orange-400', desc: 'ATL' },
                { label: 'Form', value: tsbData[tsbData.length - 1]?.TSB || 0, color: 'text-green-400', desc: 'TSB' },
              ].map(m => (
                <div key={m.label} className="bg-white/5 rounded-xl p-2 text-center">
                  <div className={`text-lg font-black ${m.color}`}>{m.value}</div>
                  <div className="text-text-muted text-[10px]">{m.label} ({m.desc})</div>
                </div>
              ))}
            </div>
          </Card>

          {/* Daily Volume */}
          <Card>
            <h3 className="text-text-primary font-bold mb-3">Daily Workout Volume (30d)</h3>
            <ResponsiveContainer width="100%" height={150}>
              <BarChart data={thirtyDayData.filter((_, i) => i % 3 === 0)}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="day" tick={{ fill: '#95A5A6', fontSize: 10 }} />
                <YAxis tick={{ fill: '#95A5A6', fontSize: 10 }} />
                <Tooltip contentStyle={{ background: '#1a2332', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }} />
                <Bar dataKey="duration" fill="#007BFF" radius={[4, 4, 0, 0]} name="Minutes" />
                <Bar dataKey="calories" fill="#f97316" radius={[4, 4, 0, 0]} name="Calories" />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          {/* AI Insights */}
          <Card gradient>
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={14} className="text-purple-400" />
              <h3 className="text-text-primary font-bold">AI Performance Insights</h3>
            </div>
            <div className="flex flex-col gap-2">
              {[
                streak >= 3 ? `🔥 Your ${streak}-day streak shows incredible consistency!` : '💡 Build consistency — try to work out 3 days in a row.',
                totalWorkouts >= 10 ? `💪 ${totalWorkouts} workouts completed! You're building a strong habit.` : '🎯 Aim for 10 total workouts to unlock the Week Warrior badge.',
                weekHours >= 3 ? `⚡ ${weekHours.toFixed(1)}h of training this week — excellent volume!` : '📈 Try to hit 3+ hours of training per week for optimal fitness gains.',
                `📊 Your training TSB suggests ${(tsbData[tsbData.length - 1]?.TSB || 0) > -10 ? 'you\'re well-recovered and ready to perform!' : 'you may need an extra recovery day.'}`,
              ].map((insight, i) => (
                <div key={i} className="flex items-start gap-2 p-2.5 bg-white/5 rounded-xl">
                  <Sparkles size={10} className="text-purple-400 mt-1 flex-shrink-0" />
                  <span className="text-text-secondary text-xs">{insight}</span>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
