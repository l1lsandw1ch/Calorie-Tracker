// Food item detected by AI
export interface DetectedFood {
  name: string;
  estimated_grams: number;
  estimated_calories: number;
  protein: number;
  carbs: number;
  fats: number;
  confidence: number;
  calories_per_100g: number;
  protein_per_100g: number;
  carbs_per_100g: number;
  fats_per_100g: number;
}

// Full AI analysis result
export interface FoodAnalysisResult {
  detected_foods: DetectedFood[];
  total_calories: number;
  total_protein: number;
  total_carbs: number;
  total_fats: number;
  total_grams: number;
  meal_description: string;
  analysis_notes: string;
}

// Meal item for editing in the UI (client-side state)
export interface EditableMealItem {
  id?: string; // undefined for new items
  name: string;
  grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  confidence: number;
  caloriesPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
}

// Meal from database with items
export interface MealWithItems {
  id: string;
  userId: string;
  imageUrl: string | null;
  imageData: string | null;
  category: string;
  name: string | null;
  notes: string | null;
  loggedAt: Date;
  createdAt: Date;
  updatedAt: Date;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  totalGrams: number;
  items: MealItemData[];
}

export interface MealItemData {
  id: string;
  mealId: string;
  name: string;
  grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  confidence: number;
  caloriesPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
  createdAt: Date;
  updatedAt: Date;
}

// User settings
export interface UserSettingsData {
  id: string;
  userId: string;
  calorieGoal: number;
  proteinGoal: number;
  carbsGoal: number;
  fatGoal: number;
  waterGoalMl: number;
}

// User profile for personal plan calculations
export interface UserProfileData {
  id: string;
  userId: string;
  name: string | null;
  gender: string;
  age: number;
  heightCm: number;
  weightKg: number;
  bodyFatPercent: number | null;
  goal: string;
  activityLevel: string;
  bmr: number;
  tdee: number;
  targetCalories: number;
  onboardingDone: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Daily nutrition summary
export interface DailyNutrition {
  date: string;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  mealCount: number;
}

// Chart data for weekly view
export interface WeeklyChartData {
  day: string;
  date: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

// API response types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export type MealCategory = "breakfast" | "lunch" | "dinner" | "snack" | "general";
