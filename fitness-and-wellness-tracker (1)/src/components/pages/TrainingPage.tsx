import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';
import { Badge } from '../ui/Badge';
import { format, subDays } from 'date-fns';
import {
  User, Edit3, Save, Target, Scale, Ruler,
  Sparkles, Moon, Sun, BarChart2, TrendingUp
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area
} from 'recharts';

export function TrainingPage() {
  const { profile, updateProfile, logs, getLogForDate } = useApp();
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({ ...profile });
  const [activeTab, setActiveTab] = useState<'profile' | 'stats' | 'plans'>('profile');

  function saveProfile() {
    updateProfile(formData);
    setEditing(false);
  }

  // Weight trend
  const weightData = Array.from({ length: 30 }, (_, i) => {
    const d = subDays(new Date(), 29 - i);
    const log = getLogForDate(format(d, 'yyyy-MM-dd'));
    return { day: format(d, 'MMM d'), weight: log.weight || null };
  }).filter(d => d.weight !== null);

  // Steps trend
  const stepsData = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(new Date(), 6 - i);
    const log = getLogForDate(format(d, 'yyyy-MM-dd'));
    return { day: format(d, 'EEE'), steps: log.steps || 0, goal: profile.stepGoal };
  });

  const bmi = profile.weight / ((profile.height / 100) ** 2);
  const bmiCategory = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese';
  const bmiColor = bmi < 18.5 ? 'orange' : bmi < 25 ? 'green' : bmi < 30 ? 'orange' : 'red';

  const totalWorkouts = logs.reduce((s, l) => s + (l.workoutsCompleted || []).length, 0);
  const avgSteps = logs.filter(l => l.steps).length > 0
    ? Math.round(logs.reduce((s, l) => s + (l.steps || 0), 0) / logs.filter(l => l.steps).length)
    : 0;

  const trainingPlans = [
    { name: 'Beginner Strength', weeks: 8, workoutsPerWeek: 3, description: 'Build foundational strength with compound movements', emoji: '🏋️', color: 'green' },
    { name: 'HIIT Fat Burn', weeks: 6, workoutsPerWeek: 4, description: 'High-intensity program for maximum fat loss', emoji: '⚡', color: 'red' },
    { name: '5K Training Plan', weeks: 8, workoutsPerWeek: 4, description: 'Progressive running program from couch to 5K', emoji: '🏃', color: 'blue' },
    { name: 'Athlete Performance', weeks: 12, workoutsPerWeek: 5, description: 'Advanced program for peak athletic performance', emoji: '🎯', color: 'purple' },
    { name: 'Yoga & Flexibility', weeks: 4, workoutsPerWeek: 5, description: 'Improve mobility, reduce stress and recover faster', emoji: '🧘', color: 'orange' },
  ];

  return (
    <div className="flex flex-col gap-4 pb-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#2C3E50] to-[#007BFF]/30 p-5">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#007BFF]/30 flex items-center justify-center text-3xl border border-[#007BFF]/40">
            {profile.name.charAt(0)}
          </div>
          <div>
            <h1 className="text-white font-black text-xl">{profile.name}</h1>
            <p className="text-white/60 text-xs">{profile.age} yrs • {profile.height}cm • {profile.weight}kg</p>
            <div className="flex gap-2 mt-1">
              <Badge variant="blue" size="sm">BMI: {bmi.toFixed(1)}</Badge>
              <Badge variant={bmiColor as any} size="sm">{bmiCategory}</Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 bg-surface rounded-2xl p-1">
        {(['profile', 'stats', 'plans'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 rounded-xl text-xs font-semibold capitalize transition-all ${activeTab === tab ? 'bg-[#007BFF] text-white' : 'text-text-muted'}`}>
            {tab === 'profile' ? '👤 Profile' : tab === 'stats' ? '📊 Stats' : '📋 Plans'}
          </button>
        ))}
      </div>

      {/* PROFILE TAB */}
      {activeTab === 'profile' && (
        <>
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-text-primary font-bold">Personal Info</h3>
              {editing ? (
                <Button size="sm" onClick={saveProfile}><Save size={12} /> Save</Button>
              ) : (
                <Button size="sm" variant="secondary" onClick={() => setEditing(true)}><Edit3 size={12} /> Edit</Button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Name', key: 'name', type: 'text', icon: User },
                { label: 'Age', key: 'age', type: 'number', icon: User },
                { label: 'Weight (kg)', key: 'weight', type: 'number', icon: Scale },
                { label: 'Height (cm)', key: 'height', type: 'number', icon: Ruler },
                { label: 'Weekly Goal (workouts)', key: 'weeklyGoal', type: 'number', icon: Target },
                { label: 'Calorie Goal', key: 'calorieGoal', type: 'number', icon: BarChart2 },
                { label: 'Step Goal', key: 'stepGoal', type: 'number', icon: TrendingUp },
              ].map(field => (
                <div key={field.key} className={field.key === 'name' ? 'col-span-2' : ''}>
                  <label className="text-text-muted text-xs block mb-1">{field.label}</label>
                  {editing ? (
                    <input
                      type={field.type}
                      value={(formData as any)[field.key]}
                      onChange={e => setFormData(prev => ({ ...prev, [field.key]: field.type === 'number' ? parseFloat(e.target.value) : e.target.value }))}
                      className="w-full bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-text-primary text-sm font-bold focus:outline-none focus:border-[#007BFF]"
                    />
                  ) : (
                    <div className="bg-white/5 rounded-xl px-3 py-2 text-text-primary text-sm font-bold">
                      {(profile as any)[field.key]}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h3 className="text-text-primary font-bold mb-3">Body Metrics</h3>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div className="bg-white/5 rounded-xl p-3 text-center">
                <div className="text-2xl font-black text-[#007BFF]">{bmi.toFixed(1)}</div>
                <div className="text-text-muted text-xs">BMI</div>
              </div>
              <div className="bg-white/5 rounded-xl p-3 text-center">
                <div className="text-2xl font-black text-green-400">{bmiCategory}</div>
                <div className="text-text-muted text-xs">Category</div>
              </div>
            </div>
            <div className="relative mb-1">
              <div className="flex h-4 rounded-full overflow-hidden">
                <div className="flex-1 bg-blue-400/40" title="Underweight" />
                <div className="flex-1 bg-green-400/40" title="Normal" />
                <div className="flex-1 bg-yellow-400/40" title="Overweight" />
                <div className="flex-1 bg-red-400/40" title="Obese" />
              </div>
              <div
                className="absolute top-0 w-2 h-4 bg-white rounded-full shadow-lg transition-all"
                style={{ left: `${Math.min(95, Math.max(2, ((bmi - 15) / 25) * 100))}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-text-muted mt-1">
              <span>15</span><span>18.5</span><span>25</span><span>30</span><span>40</span>
            </div>
          </Card>

          {/* AI Training Plan Suggestion */}
          <Card gradient>
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={14} className="text-purple-400" />
              <h3 className="text-text-primary font-bold">AI Training Suggestion</h3>
            </div>
            <p className="text-text-muted text-xs mb-3">
              Based on your BMI ({bmi.toFixed(1)}) and goal of {profile.weeklyGoal} workouts/week:
            </p>
            <div className="bg-white/5 rounded-xl p-3">
              <div className="text-[#007BFF] font-bold mb-1">
                {bmi < 18.5 ? '💪 Strength Building Program' : bmi < 25 ? '⚡ Performance Optimization' : '🔥 Fat Loss + Cardio Focus'}
              </div>
              <p className="text-text-muted text-xs">
                {bmi < 18.5
                  ? 'Focus on progressive overload with compound lifts to build muscle mass.'
                  : bmi < 25
                  ? 'You\'re in great shape! Focus on performance and strength gains.'
                  : 'Combine HIIT cardio with strength training for optimal fat loss.'}
              </p>
            </div>
          </Card>
        </>
      )}

      {/* STATS TAB */}
      {activeTab === 'stats' && (
        <>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Total Workouts', value: totalWorkouts, color: 'text-[#007BFF]', emoji: '💪' },
              { label: 'Avg Daily Steps', value: avgSteps.toLocaleString(), color: 'text-green-400', emoji: '👟' },
              { label: 'Current Weight', value: `${profile.weight}kg`, color: 'text-purple-400', emoji: '⚖️' },
              { label: 'Calorie Goal', value: profile.calorieGoal.toLocaleString(), color: 'text-orange-400', emoji: '🎯' },
            ].map(s => (
              <Card key={s.label} className="text-center">
                <div className="text-2xl mb-1">{s.emoji}</div>
                <div className={`text-xl font-black ${s.color}`}>{s.value}</div>
                <div className="text-text-muted text-xs">{s.label}</div>
              </Card>
            ))}
          </div>

          {weightData.length > 0 && (
            <Card>
              <h3 className="text-text-primary font-bold mb-3">Weight Trend</h3>
              <ResponsiveContainer width="100%" height={160}>
                <AreaChart data={weightData}>
                  <defs>
                    <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#007BFF" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#007BFF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="day" tick={{ fill: '#95A5A6', fontSize: 10 }} interval="preserveStartEnd" />
                  <YAxis domain={['dataMin - 2', 'dataMax + 2']} tick={{ fill: '#95A5A6', fontSize: 10 }} />
                  <Tooltip contentStyle={{ background: '#1a2332', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }} />
                  <Area type="monotone" dataKey="weight" stroke="#007BFF" fill="url(#weightGrad)" strokeWidth={2} name="Weight (kg)" />
                </AreaChart>
              </ResponsiveContainer>
            </Card>
          )}

          <Card>
            <h3 className="text-text-primary font-bold mb-3">Daily Steps (7d)</h3>
            <ResponsiveContainer width="100%" height={150}>
              <AreaChart data={stepsData}>
                <defs>
                  <linearGradient id="stepsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="day" tick={{ fill: '#95A5A6', fontSize: 11 }} />
                <YAxis tick={{ fill: '#95A5A6', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#1a2332', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }} />
                <Area type="monotone" dataKey="steps" stroke="#22c55e" fill="url(#stepsGrad)" strokeWidth={2} name="Steps" />
                <Line type="monotone" dataKey="goal" stroke="#007BFF" strokeWidth={1} strokeDasharray="4 4" dot={false} name="Goal" />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </>
      )}

      {/* TRAINING PLANS */}
      {activeTab === 'plans' && (
        <>
          <Card gradient>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={14} className="text-purple-400" />
              <h3 className="text-text-primary font-bold">AI Plan Recommendation</h3>
            </div>
            <p className="text-text-muted text-xs">
              Based on your profile, we recommend the{' '}
              <span className="text-[#007BFF] font-bold">
                {bmi > 25 ? 'HIIT Fat Burn' : totalWorkouts < 5 ? 'Beginner Strength' : 'Athlete Performance'}
              </span>{' '}
              plan to meet your fitness goals.
            </p>
          </Card>
          <div className="flex flex-col gap-3">
            {trainingPlans.map(plan => (
              <Card key={plan.name}>
                <div className="flex items-start gap-3">
                  <div className="text-3xl">{plan.emoji}</div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <h3 className="text-text-primary font-bold">{plan.name}</h3>
                      <Badge variant={plan.color as any} size="sm">{plan.weeks}w</Badge>
                    </div>
                    <p className="text-text-muted text-xs mb-2">{plan.description}</p>
                    <div className="flex gap-3">
                      <span className="text-text-muted text-xs">📅 {plan.weeks} weeks</span>
                      <span className="text-text-muted text-xs">💪 {plan.workoutsPerWeek}x/week</span>
                    </div>
                  </div>
                </div>
                <Button variant="secondary" size="sm" className="w-full mt-3">
                  Start This Plan
                </Button>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
