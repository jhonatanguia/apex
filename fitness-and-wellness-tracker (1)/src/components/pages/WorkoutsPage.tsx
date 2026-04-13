import React, { useState, useEffect, useRef } from 'react';
import { WORKOUTS } from '../../data/workouts';
import { Workout, WorkoutCategory, Exercise, CompletedWorkout } from '../../types';
import { useApp } from '../../context/AppContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { ProgressBar } from '../ui/ProgressBar';
import {
  Play, Pause, SkipForward, CheckCircle, X, Timer,
  Dumbbell, Flame, Clock, ChevronLeft, Zap, Star,
  Filter, Sparkles
} from 'lucide-react';
import { format } from 'date-fns';

const CATEGORY_COLORS: Record<WorkoutCategory, any> = {
  Strength: 'blue',
  Cardio: 'green',
  HIIT: 'red',
  Flexibility: 'purple',
};

const CATEGORY_EMOJI: Record<WorkoutCategory, string> = {
  Strength: '💪',
  Cardio: '🏃',
  HIIT: '🔥',
  Flexibility: '🧘',
};

const DIFFICULTY_COLORS: Record<string, any> = {
  Beginner: 'green',
  Intermediate: 'orange',
  Advanced: 'red',
};

function generateAIWorkoutRec(streak: number, weekWorkouts: number, weekGoal: number, recentCategories: string[]) {
  const remaining = weekGoal - weekWorkouts;
  if (remaining <= 0) return { rec: 'Full Body Blast', reason: 'You\'ve hit your weekly goal! Consider a bonus session or active recovery.' };
  if (recentCategories.includes('HIIT') && recentCategories.includes('Strength')) return { rec: 'Yoga Flow', reason: 'You\'ve been pushing hard! A recovery yoga session will boost your readiness.' };
  if (!recentCategories.includes('Cardio')) return { rec: '5K Runner Prep', reason: 'You haven\'t done cardio recently. A run will boost your cardiovascular health.' };
  if (streak > 3) return { rec: 'Core Crusher', reason: `Amazing ${streak}-day streak! A targeted core session will keep momentum going.` };
  return { rec: 'Morning HIIT', reason: 'A HIIT session will maximize calorie burn and boost your metabolism.' };
}

export function WorkoutsPage() {
  const { addCompletedWorkout, getTodayLog, getCurrentStreak, getWeekWorkoutCount, profile } = useApp();
  const [filter, setFilter] = useState<WorkoutCategory | 'All'>('All');
  const [selectedWorkout, setSelectedWorkout] = useState<Workout | null>(null);
  const [activeSession, setActiveSession] = useState<{ workout: Workout; exerciseIdx: number; phase: 'exercise' | 'rest'; timeLeft: number; paused: boolean; completed: Exercise[] } | null>(null);
  const [showComplete, setShowComplete] = useState<CompletedWorkout | null>(null);
  const [showAI, setShowAI] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const streak = getCurrentStreak();
  const weekWorkouts = getWeekWorkoutCount();
  const todayLog = getTodayLog();
  const recentCategories = (todayLog.workoutsCompleted || []).map(w => w.category);

  const aiRec = generateAIWorkoutRec(streak, weekWorkouts, profile.weeklyGoal, recentCategories);
  const recWorkout = WORKOUTS.find(w => w.name === aiRec.rec) || WORKOUTS[0];

  const filtered = filter === 'All' ? WORKOUTS : WORKOUTS.filter(w => w.category === filter);

  function startWorkout(workout: Workout) {
    setSelectedWorkout(null);
    const firstEx = workout.exercises[0];
    const time = firstEx.duration || (firstEx.sets ? 60 : 30);
    setActiveSession({
      workout,
      exerciseIdx: 0,
      phase: 'exercise',
      timeLeft: time,
      paused: false,
      completed: [],
    });
  }

  useEffect(() => {
    if (!activeSession || activeSession.paused) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    timerRef.current = setInterval(() => {
      setActiveSession(prev => {
        if (!prev) return null;
        if (prev.timeLeft <= 1) {
          const ex = prev.workout.exercises[prev.exerciseIdx];
          if (prev.phase === 'exercise') {
            if (ex.rest && ex.rest > 0) {
              return { ...prev, phase: 'rest', timeLeft: ex.rest };
            } else {
              return moveToNext(prev);
            }
          } else {
            return moveToNext(prev);
          }
        }
        return { ...prev, timeLeft: prev.timeLeft - 1 };
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [activeSession?.paused, activeSession?.exerciseIdx, activeSession?.phase]);

  function moveToNext(prev: NonNullable<typeof activeSession>): NonNullable<typeof activeSession> | null {
    const nextIdx = prev.exerciseIdx + 1;
    const newCompleted = [...prev.completed, prev.workout.exercises[prev.exerciseIdx]];
    if (nextIdx >= prev.workout.exercises.length) {
      finishWorkout(prev.workout, newCompleted);
      return null;
    }
    const nextEx = prev.workout.exercises[nextIdx];
    const time = nextEx.duration || (nextEx.sets ? 60 : 30);
    return { ...prev, exerciseIdx: nextIdx, phase: 'exercise', timeLeft: time, completed: newCompleted };
  }

  function finishWorkout(workout: Workout, completed: Exercise[]) {
    const cw: CompletedWorkout = {
      id: `${Date.now()}`,
      workoutId: workout.id,
      name: workout.name,
      duration: workout.duration,
      calories: workout.calories,
      date: format(new Date(), 'yyyy-MM-dd'),
      exercises: completed.map(e => ({ name: e.name, sets: e.sets, reps: e.reps, duration: e.duration })),
      category: workout.category,
    };
    addCompletedWorkout(cw);
    setActiveSession(null);
    setShowComplete(cw);
  }

  function skipExercise() {
    setActiveSession(prev => prev ? moveToNext(prev) : null);
  }

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  // Active Session View
  if (activeSession) {
    const ex = activeSession.workout.exercises[activeSession.exerciseIdx];
    const totalExercises = activeSession.workout.exercises.length;
    const progress = (activeSession.exerciseIdx / totalExercises) * 100 + (activeSession.phase === 'rest' ? (1 / totalExercises) * 50 : 0);

    return (
      <div className="flex flex-col gap-4 pb-6">
        <div className="flex items-center justify-between">
          <button onClick={() => { setActiveSession(null); if (timerRef.current) clearInterval(timerRef.current); }}
            className="flex items-center gap-1 text-text-muted hover:text-text-primary">
            <X size={18} /> End
          </button>
          <h2 className="text-text-primary font-bold text-sm">{activeSession.workout.name}</h2>
          <div className="text-text-muted text-xs">{activeSession.exerciseIdx + 1}/{totalExercises}</div>
        </div>

        <ProgressBar value={progress} color="blue" size="md" />

        {/* Timer */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#007BFF]/30 to-[#2C3E50] p-8 text-center">
          <div className={`text-xs font-bold uppercase tracking-widest mb-2 ${activeSession.phase === 'rest' ? 'text-yellow-400' : 'text-[#007BFF]'}`}>
            {activeSession.phase === 'rest' ? '😮‍💨 Rest Period' : '💪 Exercise Time'}
          </div>
          <div className="text-6xl font-black text-white mb-2">{formatTime(activeSession.timeLeft)}</div>
          <div className="text-white/70 text-sm">{activeSession.phase === 'rest' ? `Next: ${activeSession.workout.exercises[Math.min(activeSession.exerciseIdx + 1, totalExercises - 1)]?.name}` : ex.description}</div>
        </div>

        {/* Current Exercise */}
        <Card gradient>
          <h3 className="text-text-primary font-black text-xl mb-1">{ex.name}</h3>
          <div className="flex gap-4">
            {ex.sets && <div><span className="text-[#007BFF] font-bold">{ex.sets}</span> <span className="text-text-muted text-sm">sets</span></div>}
            {ex.reps && <div><span className="text-[#007BFF] font-bold">{ex.reps}</span> <span className="text-text-muted text-sm">reps</span></div>}
            {ex.duration && !ex.sets && <div><span className="text-[#007BFF] font-bold">{ex.duration}s</span> <span className="text-text-muted text-sm">duration</span></div>}
            {ex.rest && <div><span className="text-yellow-400 font-bold">{ex.rest}s</span> <span className="text-text-muted text-sm">rest</span></div>}
          </div>
        </Card>

        {/* Controls */}
        <div className="flex gap-3">
          <Button
            variant="secondary"
            className="flex-1"
            onClick={() => setActiveSession(prev => prev ? { ...prev, paused: !prev.paused } : null)}
          >
            {activeSession.paused ? <><Play size={16} /> Resume</> : <><Pause size={16} /> Pause</>}
          </Button>
          <Button variant="ghost" onClick={skipExercise}>
            <SkipForward size={16} /> Skip
          </Button>
        </div>

        {/* Exercise Checklist */}
        <Card>
          <h4 className="text-text-muted text-xs font-semibold mb-2">EXERCISE CHECKLIST</h4>
          <div className="flex flex-col gap-1.5">
            {activeSession.workout.exercises.map((e, i) => (
              <div key={i} className={`flex items-center gap-2 py-1.5 px-2 rounded-lg text-xs font-medium transition-all
                ${i < activeSession.exerciseIdx ? 'text-green-400 bg-green-500/10' :
                  i === activeSession.exerciseIdx ? 'text-white bg-[#007BFF]/20' : 'text-text-muted'}`}>
                {i < activeSession.exerciseIdx ? <CheckCircle size={12} /> : <div className="w-3 h-3 rounded-full border border-current" />}
                {e.name}
              </div>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  // Completion Screen
  if (showComplete) {
    return (
      <div className="flex flex-col items-center gap-6 pb-6 pt-4">
        <div className="text-6xl">🎉</div>
        <div className="text-center">
          <h1 className="text-white font-black text-3xl mb-1">Workout Complete!</h1>
          <p className="text-text-muted">You crushed it! Amazing effort.</p>
        </div>
        <Card gradient className="w-full text-center">
          <h2 className="text-white font-bold text-lg mb-4">{showComplete.name}</h2>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <div className="text-2xl font-black text-[#007BFF]">{showComplete.duration}</div>
              <div className="text-text-muted text-xs">minutes</div>
            </div>
            <div>
              <div className="text-2xl font-black text-orange-400">{showComplete.calories}</div>
              <div className="text-text-muted text-xs">calories</div>
            </div>
            <div>
              <div className="text-2xl font-black text-green-400">{showComplete.exercises.length}</div>
              <div className="text-text-muted text-xs">exercises</div>
            </div>
          </div>
        </Card>
        <div className="flex items-center gap-3 w-full">
          {[
            { icon: '🔥', label: 'Keep Streak', sub: `${streak + 1} days` },
            { icon: '⭐', label: 'New Badge', sub: 'Earned!' },
            { icon: '📈', label: 'Progress', sub: 'Updated' },
          ].map(item => (
            <Card key={item.label} className="flex-1 text-center p-3">
              <div className="text-2xl mb-1">{item.icon}</div>
              <div className="text-text-primary text-xs font-bold">{item.label}</div>
              <div className="text-text-muted text-[10px]">{item.sub}</div>
            </Card>
          ))}
        </div>
        <Button className="w-full" size="lg" onClick={() => setShowComplete(null)}>
          <Star size={16} /> Back to Workouts
        </Button>
      </div>
    );
  }

  // Workout Detail View
  if (selectedWorkout) {
    return (
      <div className="flex flex-col gap-4 pb-6">
        <button onClick={() => setSelectedWorkout(null)} className="flex items-center gap-1 text-text-muted hover:text-text-primary">
          <ChevronLeft size={18} /> Back
        </button>
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#007BFF]/20 to-[#2C3E50] p-6">
          <div className="text-4xl mb-2">{selectedWorkout.emoji}</div>
          <h1 className="text-white font-black text-2xl mb-1">{selectedWorkout.name}</h1>
          <p className="text-white/70 text-sm mb-3">{selectedWorkout.description}</p>
          <div className="flex gap-2 flex-wrap">
            <Badge variant={CATEGORY_COLORS[selectedWorkout.category]}>{CATEGORY_EMOJI[selectedWorkout.category]} {selectedWorkout.category}</Badge>
            <Badge variant={DIFFICULTY_COLORS[selectedWorkout.difficulty]}>{selectedWorkout.difficulty}</Badge>
            <Badge variant="gray"><Clock size={10} className="inline mr-1" />{selectedWorkout.duration} min</Badge>
            <Badge variant="orange"><Flame size={10} className="inline mr-1" />{selectedWorkout.calories} kcal</Badge>
          </div>
        </div>
        <Button className="w-full" size="lg" onClick={() => startWorkout(selectedWorkout)}>
          <Play size={18} /> Start Workout
        </Button>
        <Card>
          <h3 className="text-text-primary font-bold mb-3">Exercise List</h3>
          <div className="flex flex-col gap-2">
            {selectedWorkout.exercises.map((ex, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
                <div className="w-7 h-7 rounded-lg bg-[#007BFF]/20 flex items-center justify-center text-[#007BFF] text-xs font-bold flex-shrink-0">{i + 1}</div>
                <div className="flex-1">
                  <div className="text-text-primary font-semibold text-sm">{ex.name}</div>
                  <div className="text-text-muted text-xs">
                    {ex.sets && `${ex.sets} sets`}
                    {ex.reps && ` × ${ex.reps} reps`}
                    {ex.duration && !ex.sets && ` ${ex.duration}s`}
                    {ex.rest && ` • ${ex.rest}s rest`}
                  </div>
                  {ex.description && <div className="text-text-muted text-[10px] mt-0.5 italic">{ex.description}</div>}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  // Main Workouts List
  return (
    <div className="flex flex-col gap-4 pb-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-text-primary font-black text-xl">Workouts</h1>
          <p className="text-text-muted text-xs">6 pre-built programs</p>
        </div>
        <button onClick={() => setShowAI(!showAI)} className="flex items-center gap-1.5 bg-purple-500/20 border border-purple-500/30 px-3 py-1.5 rounded-full">
          <Sparkles size={14} className="text-purple-400" />
          <span className="text-purple-300 text-xs font-semibold">AI Pick</span>
        </button>
      </div>

      {/* AI Recommendation */}
      {showAI && (
        <Card gradient>
          <div className="flex items-center gap-2 mb-2">
            <Sparkles size={14} className="text-purple-400" />
            <span className="text-text-primary font-bold text-sm">AI Workout Recommendation</span>
          </div>
          <h3 className="text-[#007BFF] font-black text-lg mb-1">{aiRec.rec}</h3>
          <p className="text-text-muted text-xs mb-3">{aiRec.reason}</p>
          <Button size="sm" onClick={() => { setSelectedWorkout(recWorkout); setShowAI(false); }}>
            <Play size={12} /> View Workout
          </Button>
        </Card>
      )}

      {/* Category Filter */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {(['All', 'Strength', 'Cardio', 'HIIT', 'Flexibility'] as const).map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
              filter === cat ? 'bg-[#007BFF] text-white' : 'bg-white/10 text-text-muted hover:bg-white/20'
            }`}
          >
            {cat !== 'All' && CATEGORY_EMOJI[cat as WorkoutCategory]} {cat}
          </button>
        ))}
      </div>

      {/* Workout Cards */}
      <div className="grid grid-cols-1 gap-3">
        {filtered.map(workout => (
          <Card key={workout.id} onClick={() => setSelectedWorkout(workout)}>
            <div className="flex items-start gap-3">
              <div className="text-3xl flex-shrink-0">{workout.emoji}</div>
              <div className="flex-1">
                <div className="flex items-start justify-between mb-1">
                  <h3 className="text-text-primary font-bold">{workout.name}</h3>
                  <Badge variant={DIFFICULTY_COLORS[workout.difficulty]} size="sm">{workout.difficulty}</Badge>
                </div>
                <p className="text-text-muted text-xs mb-2 line-clamp-1">{workout.description}</p>
                <div className="flex gap-3">
                  <div className="flex items-center gap-1 text-text-muted text-xs">
                    <Clock size={10} />{workout.duration} min
                  </div>
                  <div className="flex items-center gap-1 text-text-muted text-xs">
                    <Flame size={10} className="text-orange-400" />{workout.calories} kcal
                  </div>
                  <div className="flex items-center gap-1 text-text-muted text-xs">
                    <Dumbbell size={10} />{workout.exercises.length} exercises
                  </div>
                </div>
                <div className="flex gap-1.5 mt-2">
                  <Badge variant={CATEGORY_COLORS[workout.category]} size="sm">{CATEGORY_EMOJI[workout.category]} {workout.category}</Badge>
                </div>
              </div>
              <Play size={16} className="text-[#007BFF] flex-shrink-0 mt-1" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
