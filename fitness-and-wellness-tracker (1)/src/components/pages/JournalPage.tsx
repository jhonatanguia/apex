import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';
import { FOOD_DATABASE } from '../../data/workouts';
import { FoodItem } from '../../types';
import {
  Moon, Zap, Heart, Brain, Plus, Trash2, Search,
  TrendingUp, Sun, Utensils, Apple, ChevronDown, ChevronUp,
  Sparkles, X, Coffee
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend
} from 'recharts';
import { format, subDays } from 'date-fns';

type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

const MEAL_ICONS = { breakfast: Coffee, lunch: Utensils, dinner: Apple, snack: Utensils };
const MEAL_LABELS = { breakfast: '☀️ Breakfast', lunch: '🥗 Lunch', dinner: '🌙 Dinner', snack: '🍎 Snack' };

function generateAIMealRecommendation(calorieGoal: number, eaten: number, burned: number) {
  const remaining = calorieGoal - eaten + burned;
  const suggestions = remaining > 600
    ? ['Grilled chicken breast with quinoa', 'Salmon with roasted vegetables', 'Lentil soup with whole grain bread']
    : remaining > 300
    ? ['Greek yogurt with berries', 'Hard boiled eggs with avocado', 'Protein shake with banana']
    : ['Apple with almond butter', 'Handful of mixed nuts', 'Cucumber slices with hummus'];
  return { remaining, suggestions };
}

export function JournalPage() {
  const { getTodayLog, updateTodayLog, addFoodItem, removeFoodItem, profile, getLogForDate } = useApp();
  const todayLog = getTodayLog();

  const [activeSection, setActiveSection] = useState<'energy' | 'food' | 'trends'>('energy');
  const [showFoodModal, setShowFoodModal] = useState(false);
  const [activeMeal, setActiveMeal] = useState<MealType>('breakfast');
  const [foodSearch, setFoodSearch] = useState('');
  const [expandedMeal, setExpandedMeal] = useState<MealType | null>(null);
  const [showAI, setShowAI] = useState(false);

  // Sleep form
  const [sleepDuration, setSleepDuration] = useState(todayLog.sleep?.duration?.toString() || '');
  const [sleepQuality, setSleepQuality] = useState(todayLog.sleep?.quality?.toString() || '');
  const [sleepNeeded, setSleepNeeded] = useState(todayLog.sleep?.needed?.toString() || '8');
  const [stress, setStress] = useState(todayLog.stress?.toString() || '');
  const [recovery, setRecovery] = useState(todayLog.recovery?.toString() || '');
  const [exertion, setExertion] = useState(todayLog.exertion?.toString() || '');

  const getMealCalories = (meal: MealType) =>
    (todayLog.meals?.[meal] || []).reduce((s, f) => s + f.calories * f.quantity, 0);

  const totalEaten = (['breakfast', 'lunch', 'dinner', 'snack'] as MealType[]).reduce(
    (s, m) => s + getMealCalories(m), 0
  );
  const totalBurned = (todayLog.workoutsCompleted || []).reduce((s, w) => s + w.calories, 0) +
    (todayLog.cardioMinutes || 0) * 8;
  const totalProtein = (['breakfast', 'lunch', 'dinner', 'snack'] as MealType[]).reduce(
    (s, m) => s + (todayLog.meals?.[m] || []).reduce((ms, f) => ms + f.protein * f.quantity, 0), 0
  );
  const totalCarbs = (['breakfast', 'lunch', 'dinner', 'snack'] as MealType[]).reduce(
    (s, m) => s + (todayLog.meals?.[m] || []).reduce((ms, f) => ms + f.carbs * f.quantity, 0), 0
  );
  const totalFat = (['breakfast', 'lunch', 'dinner', 'snack'] as MealType[]).reduce(
    (s, m) => s + (todayLog.meals?.[m] || []).reduce((ms, f) => ms + f.fat * f.quantity, 0), 0
  );

  const filteredFoods = FOOD_DATABASE.filter(f =>
    f.name.toLowerCase().includes(foodSearch.toLowerCase())
  );

  function saveSleepData() {
    updateTodayLog({
      sleep: {
        duration: parseFloat(sleepDuration) || 0,
        quality: parseInt(sleepQuality) || 0,
        needed: parseFloat(sleepNeeded) || 8,
      },
      stress: parseInt(stress) || undefined,
      recovery: parseInt(recovery) || undefined,
      exertion: parseInt(exertion) || undefined,
    });
  }

  function addFood(food: typeof FOOD_DATABASE[0]) {
    const item: FoodItem = {
      id: `${Date.now()}`,
      name: food.name,
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      fat: food.fat,
      quantity: 1,
      unit: food.unit,
    };
    addFoodItem(activeMeal, item);
    setShowFoodModal(false);
    setFoodSearch('');
  }

  // Trend data
  const trendData = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(new Date(), 6 - i);
    const log = getLogForDate(format(d, 'yyyy-MM-dd'));
    const eaten = (['breakfast', 'lunch', 'dinner', 'snack'] as MealType[]).reduce(
      (s, m) => s + (log.meals?.[m] || []).reduce((ms: number, f: FoodItem) => ms + f.calories * f.quantity, 0), 0
    );
    const burned = (log.workoutsCompleted || []).reduce((s: number, w: any) => s + w.calories, 0) + (log.cardioMinutes || 0) * 8;
    return {
      day: format(d, 'EEE'),
      eaten: eaten || 0,
      burned: burned || 0,
      net: (eaten - burned) || 0,
    };
  });

  const aiRec = generateAIMealRecommendation(profile.calorieGoal, totalEaten, totalBurned);
  const bodyEnergy = (() => {
    const sleep = todayLog.sleep;
    const s = todayLog.stress || 5;
    const r = todayLog.recovery || 5;
    if (!sleep) return null;
    const sleepScore = Math.min(100, (sleep.duration / sleep.needed) * 100);
    const stressScore = ((10 - s) / 10) * 100;
    const recoveryScore = (r / 10) * 100;
    return Math.round((sleepScore * 0.4 + stressScore * 0.3 + recoveryScore * 0.3));
  })();

  return (
    <div className="flex flex-col gap-4 pb-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-text-primary font-black text-xl">Health Journal</h1>
          <p className="text-text-muted text-xs">{format(new Date(), 'EEEE, MMMM d')}</p>
        </div>
        <button onClick={() => setShowAI(!showAI)} className="flex items-center gap-1.5 bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-500/30 px-3 py-1.5 rounded-full">
          <Sparkles size={14} className="text-purple-400" />
          <span className="text-purple-300 text-xs font-semibold">AI</span>
        </button>
      </div>

      {/* AI Recommendations Panel */}
      {showAI && (
        <Card gradient>
          <div className="flex items-center gap-2 mb-3">
            <Sparkles size={16} className="text-purple-400" />
            <h3 className="text-text-primary font-bold">AI Nutrition Coach</h3>
          </div>
          <p className="text-text-muted text-xs mb-3">
            You have <span className="text-[#007BFF] font-bold">{aiRec.remaining} kcal</span> remaining today. Here are smart meal suggestions:
          </p>
          <div className="flex flex-col gap-2">
            {aiRec.suggestions.map((s, i) => (
              <div key={i} className="flex items-center gap-2 bg-white/5 rounded-xl p-2.5">
                <span className="text-purple-400 text-xs font-bold">{i + 1}.</span>
                <span className="text-text-primary text-xs">{s}</span>
              </div>
            ))}
          </div>
          {bodyEnergy !== null && (
            <div className="mt-3 p-3 bg-white/5 rounded-xl">
              <p className="text-text-muted text-xs">
                💡 Your body energy is <span className={`font-bold ${bodyEnergy >= 70 ? 'text-green-400' : 'text-yellow-400'}`}>{bodyEnergy}%</span>.
                {bodyEnergy >= 70 ? ' Great time for a high-intensity workout!' : ' Consider a lighter recovery session today.'}
              </p>
            </div>
          )}
        </Card>
      )}

      {/* Section Tabs */}
      <div className="flex gap-2 bg-surface rounded-2xl p-1">
        {(['energy', 'food', 'trends'] as const).map(s => (
          <button
            key={s}
            onClick={() => setActiveSection(s)}
            className={`flex-1 py-2 rounded-xl text-xs font-semibold capitalize transition-all ${
              activeSection === s ? 'bg-[#007BFF] text-white' : 'text-text-muted'
            }`}
          >
            {s === 'energy' ? '⚡ Energy' : s === 'food' ? '🍽️ Food' : '📈 Trends'}
          </button>
        ))}
      </div>

      {/* ENERGY SECTION */}
      {activeSection === 'energy' && (
        <>
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <Moon size={16} className="text-indigo-400" />
              <h3 className="text-text-primary font-bold">Sleep Tracking</h3>
            </div>
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div>
                <label className="text-text-muted text-xs block mb-1">Duration (hrs)</label>
                <input value={sleepDuration} onChange={e => setSleepDuration(e.target.value)}
                  type="number" step="0.5" placeholder="7.5"
                  className="w-full bg-white/10 rounded-xl px-3 py-2 text-text-primary text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#007BFF]" />
              </div>
              <div>
                <label className="text-text-muted text-xs block mb-1">Quality (1-10)</label>
                <input value={sleepQuality} onChange={e => setSleepQuality(e.target.value)}
                  type="number" min="1" max="10" placeholder="8"
                  className="w-full bg-white/10 rounded-xl px-3 py-2 text-text-primary text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#007BFF]" />
              </div>
              <div>
                <label className="text-text-muted text-xs block mb-1">Needed (hrs)</label>
                <input value={sleepNeeded} onChange={e => setSleepNeeded(e.target.value)}
                  type="number" step="0.5" placeholder="8"
                  className="w-full bg-white/10 rounded-xl px-3 py-2 text-text-primary text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#007BFF]" />
              </div>
            </div>
            {todayLog.sleep && (
              <div className="mb-4">
                <ProgressBar value={todayLog.sleep.duration} max={todayLog.sleep.needed} color="purple" label={`Sleep: ${todayLog.sleep.duration}h of ${todayLog.sleep.needed}h needed`} />
              </div>
            )}
            <div className="flex items-center gap-2 mb-2">
              <Sun size={16} className="text-yellow-400" />
              <h4 className="text-text-primary font-semibold text-sm">Wellness Metrics</h4>
            </div>
            <div className="grid grid-cols-3 gap-3 mb-4">
              {[
                { label: 'Stress (1-10)', val: stress, set: setStress, icon: Zap, color: 'text-red-400', placeholder: '5' },
                { label: 'Recovery (1-10)', val: recovery, set: setRecovery, icon: Heart, color: 'text-green-400', placeholder: '7' },
                { label: 'Exertion (1-10)', val: exertion, set: setExertion, icon: TrendingUp, color: 'text-orange-400', placeholder: '6' },
              ].map(m => (
                <div key={m.label}>
                  <label className="text-text-muted text-xs block mb-1">{m.label}</label>
                  <input value={m.val} onChange={e => m.set(e.target.value)}
                    type="number" min="1" max="10" placeholder={m.placeholder}
                    className="w-full bg-white/10 rounded-xl px-3 py-2 text-text-primary text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#007BFF]" />
                </div>
              ))}
            </div>
            <Button onClick={saveSleepData} className="w-full">Save Energy Data</Button>
          </Card>

          {bodyEnergy !== null && (
            <Card gradient>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-text-primary font-bold">Body Energy Score</h3>
                <div className={`text-3xl font-black ${bodyEnergy >= 75 ? 'text-green-400' : bodyEnergy >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                  {bodyEnergy}%
                </div>
              </div>
              <ProgressBar value={bodyEnergy} color={bodyEnergy >= 75 ? 'green' : bodyEnergy >= 50 ? 'orange' : 'red'} size="lg" />
              <div className="grid grid-cols-2 gap-3 mt-4">
                {[
                  { label: 'Sleep Score', value: todayLog.sleep ? Math.round((todayLog.sleep.duration / todayLog.sleep.needed) * 100) : 0, color: 'blue' },
                  { label: 'Recovery', value: ((todayLog.recovery || 5) / 10) * 100, color: 'green' },
                  { label: 'Low Stress', value: ((10 - (todayLog.stress || 5)) / 10) * 100, color: 'orange' },
                  { label: 'Readiness', value: bodyEnergy, color: 'purple' },
                ].map(m => (
                  <div key={m.label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-text-muted">{m.label}</span>
                      <span className="text-text-primary font-semibold">{Math.round(m.value)}%</span>
                    </div>
                    <ProgressBar value={m.value} color={m.color as any} size="sm" />
                  </div>
                ))}
              </div>
            </Card>
          )}
        </>
      )}

      {/* FOOD SECTION */}
      {activeSection === 'food' && (
        <>
          {/* Energy Bar */}
          <Card gradient>
            <h3 className="text-text-primary font-bold mb-3">Energy Balance</h3>
            <div className="flex justify-between mb-2">
              <div className="text-center">
                <div className="text-xl font-black text-green-400">{totalEaten}</div>
                <div className="text-text-muted text-[10px]">eaten kcal</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-black text-[#007BFF]">{profile.calorieGoal}</div>
                <div className="text-text-muted text-[10px]">goal kcal</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-black text-orange-400">{totalBurned}</div>
                <div className="text-text-muted text-[10px]">burned kcal</div>
              </div>
            </div>
            <ProgressBar value={totalEaten} max={profile.calorieGoal} color="green" size="lg" />
            <div className="grid grid-cols-3 gap-2 mt-3">
              {[
                { label: 'Protein', val: Math.round(totalProtein), goal: 150, color: 'blue', unit: 'g' },
                { label: 'Carbs', val: Math.round(totalCarbs), goal: 250, color: 'orange', unit: 'g' },
                { label: 'Fat', val: Math.round(totalFat), goal: 80, color: 'purple', unit: 'g' },
              ].map(m => (
                <div key={m.label} className="bg-white/5 rounded-xl p-2 text-center">
                  <div className="text-text-primary font-bold text-sm">{m.val}{m.unit}</div>
                  <div className="text-text-muted text-[10px] mb-1">{m.label}</div>
                  <ProgressBar value={m.val} max={m.goal} color={m.color as any} size="sm" />
                </div>
              ))}
            </div>
          </Card>

          {/* Meal Sections */}
          {(['breakfast', 'lunch', 'dinner', 'snack'] as MealType[]).map(meal => {
            const MealIcon = MEAL_ICONS[meal];
            const mealCals = getMealCalories(meal);
            const items = todayLog.meals?.[meal] || [];
            const isExpanded = expandedMeal === meal;
            return (
              <Card key={meal}>
                <div className="flex items-center justify-between mb-2">
                  <button className="flex items-center gap-2" onClick={() => setExpandedMeal(isExpanded ? null : meal)}>
                    <span className="text-base">{MEAL_LABELS[meal]}</span>
                    <span className="text-text-muted text-xs">{mealCals} kcal</span>
                    {isExpanded ? <ChevronUp size={14} className="text-text-muted" /> : <ChevronDown size={14} className="text-text-muted" />}
                  </button>
                  <button
                    onClick={() => { setActiveMeal(meal); setShowFoodModal(true); }}
                    className="w-7 h-7 rounded-lg bg-[#007BFF]/20 flex items-center justify-center hover:bg-[#007BFF]/40 transition-all"
                  >
                    <Plus size={14} className="text-[#007BFF]" />
                  </button>
                </div>
                {items.length > 0 && (
                  <div className={`overflow-hidden transition-all duration-300 ${isExpanded ? 'max-h-96' : 'max-h-0'}`}>
                    <div className="flex flex-col gap-1.5 pt-2 border-t border-white/5">
                      {items.map(f => (
                        <div key={f.id} className="flex items-center justify-between p-2 bg-white/5 rounded-xl">
                          <div>
                            <div className="text-text-primary text-xs font-semibold">{f.name}</div>
                            <div className="text-text-muted text-[10px]">{f.calories * f.quantity} kcal • P:{Math.round(f.protein * f.quantity)}g C:{Math.round(f.carbs * f.quantity)}g F:{Math.round(f.fat * f.quantity)}g</div>
                          </div>
                          <button onClick={() => removeFoodItem(meal, f.id)}>
                            <Trash2 size={12} className="text-red-400" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {items.length === 0 && (
                  <p className="text-text-muted text-xs">No food logged yet. Tap + to add.</p>
                )}
              </Card>
            );
          })}
        </>
      )}

      {/* TRENDS SECTION */}
      {activeSection === 'trends' && (
        <>
          <Card>
            <h3 className="text-text-primary font-bold mb-4">7-Day Energy Trend</h3>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorEaten" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorBurned" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="day" tick={{ fill: '#95A5A6', fontSize: 11 }} />
                <YAxis tick={{ fill: '#95A5A6', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#1a2332', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }} />
                <Legend wrapperStyle={{ color: '#95A5A6', fontSize: 11 }} />
                <Area type="monotone" dataKey="eaten" stroke="#22c55e" fill="url(#colorEaten)" strokeWidth={2} name="Eaten kcal" />
                <Area type="monotone" dataKey="burned" stroke="#f97316" fill="url(#colorBurned)" strokeWidth={2} name="Burned kcal" />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
          <Card>
            <h3 className="text-text-primary font-bold mb-4">Net Calories (7 Days)</h3>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="day" tick={{ fill: '#95A5A6', fontSize: 11 }} />
                <YAxis tick={{ fill: '#95A5A6', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#1a2332', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }} />
                <Bar dataKey="net" fill="#007BFF" radius={[6, 6, 0, 0]} name="Net kcal" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
          <Card>
            <div className="flex items-center gap-2 mb-3">
              <Brain size={16} className="text-purple-400" />
              <h3 className="text-text-primary font-bold">AI Nutrition Insights</h3>
            </div>
            <div className="flex flex-col gap-2">
              {[
                `Average daily intake: ${Math.round(trendData.reduce((s, d) => s + d.eaten, 0) / 7)} kcal`,
                `Total calories burned this week: ${trendData.reduce((s, d) => s + d.burned, 0)} kcal`,
                totalEaten > profile.calorieGoal
                  ? '⚠️ You\'re slightly over your calorie goal. Try lighter dinner options.'
                  : '✅ You\'re within your calorie target — great work!',
                `Protein goal status: ${Math.round(totalProtein)}g / 150g recommended`,
              ].map((insight, i) => (
                <div key={i} className="flex items-start gap-2 p-2.5 bg-white/5 rounded-xl">
                  <Sparkles size={12} className="text-purple-400 mt-0.5 flex-shrink-0" />
                  <span className="text-text-secondary text-xs">{insight}</span>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}

      {/* Food Modal */}
      {showFoodModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end justify-center" onClick={() => setShowFoodModal(false)}>
          <div className="bg-surface w-full max-w-md rounded-t-3xl p-6 border-t border-white/10 max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-text-primary font-bold capitalize">Add to {MEAL_LABELS[activeMeal]}</h3>
              <button onClick={() => setShowFoodModal(false)}><X size={20} className="text-text-muted" /></button>
            </div>
            <div className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-2 mb-4">
              <Search size={14} className="text-text-muted" />
              <input
                value={foodSearch} onChange={e => setFoodSearch(e.target.value)}
                placeholder="Search foods..."
                className="bg-transparent text-text-primary text-sm flex-1 focus:outline-none"
                autoFocus
              />
            </div>
            <div className="overflow-y-auto flex-1 flex flex-col gap-2">
              {filteredFoods.map(f => (
                <button
                  key={f.name}
                  onClick={() => addFood(f)}
                  className="flex items-center justify-between p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-all text-left"
                >
                  <div>
                    <div className="text-text-primary text-sm font-semibold">{f.name}</div>
                    <div className="text-text-muted text-xs">P:{f.protein}g C:{f.carbs}g F:{f.fat}g</div>
                  </div>
                  <div className="text-[#007BFF] font-bold text-sm">{f.calories} kcal</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
