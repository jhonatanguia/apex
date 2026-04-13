export type Page = 'home' | 'journal' | 'fitness' | 'workouts' | 'training';

export interface DailyLog {
  date: string;
  weight?: number;
  steps?: number;
  workoutMinutes?: number;
  cardioMinutes?: number;
  calories?: number;
  caloriesBurned?: number;
  sleep?: SleepData;
  stress?: number; // 1-10
  recovery?: number; // 1-10
  exertion?: number; // 1-10
  meals?: MealLog;
  workoutsCompleted?: CompletedWorkout[];
}

export interface SleepData {
  duration: number; // hours
  quality: number; // 1-10
  needed: number; // hours
}

export interface MealLog {
  breakfast?: FoodItem[];
  lunch?: FoodItem[];
  dinner?: FoodItem[];
  snack?: FoodItem[];
}

export interface FoodItem {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  quantity: number;
  unit: string;
}

export interface CompletedWorkout {
  id: string;
  workoutId: string;
  name: string;
  duration: number; // minutes
  calories: number;
  date: string;
  exercises: CompletedExercise[];
  category: WorkoutCategory;
}

export interface CompletedExercise {
  name: string;
  sets?: number;
  reps?: number;
  duration?: number;
  weight?: number;
}

export type WorkoutCategory = 'Strength' | 'Cardio' | 'HIIT' | 'Flexibility';

export interface Workout {
  id: string;
  name: string;
  category: WorkoutCategory;
  duration: number; // minutes
  calories: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  exercises: Exercise[];
  emoji: string;
}

export interface Exercise {
  name: string;
  sets?: number;
  reps?: number;
  duration?: number; // seconds
  rest?: number; // seconds
  description?: string;
}

export interface UserProfile {
  name: string;
  age: number;
  weight: number; // kg
  height: number; // cm
  weeklyGoal: number; // workouts per week
  calorieGoal: number;
  stepGoal: number;
  theme: 'dark' | 'light';
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  emoji: string;
  unlocked: boolean;
  unlockedDate?: string;
}

export interface AIRecommendation {
  type: 'workout' | 'meal' | 'recovery';
  title: string;
  description: string;
  items: string[];
  reasoning: string;
}
