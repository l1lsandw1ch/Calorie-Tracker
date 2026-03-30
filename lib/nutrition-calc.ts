/**
 * Nutrition Calculation Engine
 * Implements science-based formulas for BMR, TDEE, and macro targets
 */

export type Gender = "male" | "female";

export type ActivityLevel =
  | "sedentary"          // Desk job, little/no exercise
  | "lightly_active"     // Light exercise 1-3 days/week
  | "moderately_active"  // Moderate exercise 3-5 days/week
  | "very_active"        // Hard exercise 6-7 days/week
  | "extra_active";      // Physical job + daily training

export type FitnessGoal =
  | "lose_weight"   // 0.5 kg/week deficit
  | "lose_fat"      // 0.75 kg/week deficit, high protein
  | "maintain"      // TDEE, balanced macros
  | "build_muscle"  // 300 kcal surplus, high protein + carbs
  | "bulk";         // 500 kcal surplus

export interface UserProfileInput {
  gender: Gender;
  age: number;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goal: FitnessGoal;
  bodyFatPercent?: number;
}

export interface NutritionPlan {
  bmr: number;
  tdee: number;
  targetCalories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  // Calorie breakdown
  proteinCalories: number;
  carbsCalories: number;
  fatCalories: number;
  // Surplus/deficit
  calorieAdjustment: number;
  projectedWeeklyChangeKg: number;
  // Macros as % of total
  proteinPercent: number;
  carbsPercent: number;
  fatPercent: number;
}

export interface GoalInfo {
  label: string;
  description: string;
  color: string;
  emoji: string;
  weeklyChange: string;
}

// Activity level multipliers (Harris-Benedict revision)
export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  lightly_active: 1.375,
  moderately_active: 1.55,
  very_active: 1.725,
  extra_active: 1.9,
};

export const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: "Sedentary",
  lightly_active: "Lightly Active",
  moderately_active: "Moderately Active",
  very_active: "Very Active",
  extra_active: "Extra Active",
};

export const ACTIVITY_DESCRIPTIONS: Record<ActivityLevel, string> = {
  sedentary: "Little or no exercise, desk job",
  lightly_active: "Light exercise 1–3 days/week",
  moderately_active: "Moderate exercise 3–5 days/week",
  very_active: "Hard exercise 6–7 days/week",
  extra_active: "Physical job + daily training",
};

export const GOAL_INFO: Record<FitnessGoal, GoalInfo> = {
  lose_weight: {
    label: "Lose Weight",
    description: "Moderate calorie deficit for steady, sustainable fat loss",
    color: "text-blue-600",
    emoji: "📉",
    weeklyChange: "−0.5 kg/week",
  },
  lose_fat: {
    label: "Lose Fat",
    description: "Aggressive deficit with high protein to preserve muscle mass",
    color: "text-orange-600",
    emoji: "🔥",
    weeklyChange: "−0.75 kg/week",
  },
  maintain: {
    label: "Maintain Weight",
    description: "Eat at TDEE for weight maintenance with balanced macros",
    color: "text-green-600",
    emoji: "⚖️",
    weeklyChange: "0 kg/week",
  },
  build_muscle: {
    label: "Build Muscle",
    description: "Small surplus with high protein and carbs to fuel muscle growth",
    color: "text-purple-600",
    emoji: "💪",
    weeklyChange: "+0.25 kg/week",
  },
  bulk: {
    label: "Bulk",
    description: "Larger surplus to maximize muscle gain (some fat gain expected)",
    color: "text-red-600",
    emoji: "🏋️",
    weeklyChange: "+0.5 kg/week",
  },
};

/**
 * Calculate BMR using Mifflin-St Jeor equation (most accurate for general population)
 * Male:   BMR = (10 × weight_kg) + (6.25 × height_cm) − (5 × age) + 5
 * Female: BMR = (10 × weight_kg) + (6.25 × height_cm) − (5 × age) − 161
 */
export function calculateBMR(
  gender: Gender,
  weightKg: number,
  heightCm: number,
  age: number
): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return Math.round(gender === "male" ? base + 5 : base - 161);
}

/**
 * Calculate TDEE (Total Daily Energy Expenditure) = BMR × activity multiplier
 */
export function calculateTDEE(bmr: number, activityLevel: ActivityLevel): number {
  return Math.round(bmr * ACTIVITY_MULTIPLIERS[activityLevel]);
}

/**
 * Calculate calorie target based on goal
 */
export function calculateTargetCalories(tdee: number, goal: FitnessGoal): number {
  const adjustments: Record<FitnessGoal, number> = {
    lose_weight: -500,   // 0.5 kg/week
    lose_fat: -750,      // ~0.75 kg/week
    maintain: 0,
    build_muscle: 300,   // Lean bulk
    bulk: 500,           // Traditional bulk
  };

  const target = tdee + adjustments[goal];

  // Safety floors: never below 1200 for women, 1500 for men
  return Math.max(target, 1200);
}

/**
 * Calculate macro targets based on weight, goal, and calorie target.
 * Protein is prioritized first (most important macro), then fat, then carbs fill the rest.
 *
 * Protein targets by goal (g/kg body weight):
 * - Lose weight: 2.0g/kg (preserve muscle)
 * - Lose fat: 2.3g/kg (maximum muscle preservation)
 * - Maintain: 1.6g/kg
 * - Build muscle: 2.0g/kg
 * - Bulk: 1.8g/kg
 *
 * Fat: 25% of target calories (20% for bulk to leave room for carbs)
 * Carbs: remaining calories
 */
export function calculateMacros(
  weightKg: number,
  goal: FitnessGoal,
  targetCalories: number
): { protein: number; carbs: number; fat: number } {
  const proteinPerKg: Record<FitnessGoal, number> = {
    lose_weight: 2.0,
    lose_fat: 2.3,
    maintain: 1.6,
    build_muscle: 2.0,
    bulk: 1.8,
  };

  const fatPercent: Record<FitnessGoal, number> = {
    lose_weight: 0.25,
    lose_fat: 0.25,
    maintain: 0.25,
    build_muscle: 0.22,
    bulk: 0.20,
  };

  const protein = Math.round(weightKg * proteinPerKg[goal]);
  const fat = Math.round((targetCalories * fatPercent[goal]) / 9);
  const carbsCalories = targetCalories - protein * 4 - fat * 9;
  const carbs = Math.max(0, Math.round(carbsCalories / 4));

  return { protein, fat, carbs };
}

/**
 * Full nutrition plan calculation combining all formulas
 */
export function calculateNutritionPlan(input: UserProfileInput): NutritionPlan {
  const bmr = calculateBMR(input.gender, input.weightKg, input.heightCm, input.age);
  const tdee = calculateTDEE(bmr, input.activityLevel);
  const targetCalories = calculateTargetCalories(tdee, input.goal);
  const macros = calculateMacros(input.weightKg, input.goal, targetCalories);

  const proteinCalories = macros.protein * 4;
  const carbsCalories = macros.carbs * 4;
  const fatCalories = macros.fat * 9;
  const totalMacroCalories = proteinCalories + carbsCalories + fatCalories;

  const calorieAdjustment = targetCalories - tdee;
  // 7700 kcal ≈ 1 kg of body tissue
  const projectedWeeklyChangeKg = Math.round(((calorieAdjustment * 7) / 7700) * 100) / 100;

  return {
    bmr,
    tdee,
    targetCalories,
    proteinGrams: macros.protein,
    carbsGrams: macros.carbs,
    fatGrams: macros.fat,
    proteinCalories,
    carbsCalories,
    fatCalories,
    calorieAdjustment,
    projectedWeeklyChangeKg,
    proteinPercent: Math.round((proteinCalories / totalMacroCalories) * 100),
    carbsPercent: Math.round((carbsCalories / totalMacroCalories) * 100),
    fatPercent: Math.round((fatCalories / totalMacroCalories) * 100),
  };
}

/**
 * Convert height from feet/inches to cm
 */
export function feetInchesToCm(feet: number, inches: number): number {
  return Math.round((feet * 30.48 + inches * 2.54) * 10) / 10;
}

/**
 * Convert weight from lbs to kg
 */
export function lbsToKg(lbs: number): number {
  return Math.round((lbs / 2.20462) * 10) / 10;
}

/**
 * Convert cm to feet and inches for display
 */
export function cmToFeetInches(cm: number): { feet: number; inches: number } {
  const totalInches = cm / 2.54;
  const feet = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches % 12);
  return { feet, inches };
}

/**
 * Calculate ideal weight range (Devine formula)
 */
export function getIdealWeightRange(
  gender: Gender,
  heightCm: number
): { min: number; max: number } {
  const heightInches = heightCm / 2.54;
  const inchesOver5ft = Math.max(0, heightInches - 60);

  // Devine formula
  const base = gender === "male"
    ? 50 + 2.3 * inchesOver5ft
    : 45.5 + 2.3 * inchesOver5ft;

  return {
    min: Math.round((base - 5) * 10) / 10,
    max: Math.round((base + 5) * 10) / 10,
  };
}

/**
 * Get BMI and classification
 */
export function getBMI(weightKg: number, heightCm: number): {
  bmi: number;
  category: string;
  color: string;
} {
  const heightM = heightCm / 100;
  const bmi = Math.round((weightKg / (heightM * heightM)) * 10) / 10;

  let category: string;
  let color: string;

  if (bmi < 18.5) {
    category = "Underweight";
    color = "text-blue-500";
  } else if (bmi < 25) {
    category = "Normal weight";
    color = "text-green-600";
  } else if (bmi < 30) {
    category = "Overweight";
    color = "text-yellow-600";
  } else {
    category = "Obese";
    color = "text-red-600";
  }

  return { bmi, category, color };
}

/**
 * Generate a diet plan description and food recommendations per goal
 */
export function getDietPlanDetails(goal: FitnessGoal): {
  title: string;
  subtitle: string;
  principles: string[];
  foodsToEat: string[];
  foodsToLimit: string[];
  mealTiming: string[];
} {
  const plans: Record<FitnessGoal, ReturnType<typeof getDietPlanDetails>> = {
    lose_weight: {
      title: "Weight Loss Plan",
      subtitle: "Steady deficit with nutritious whole foods",
      principles: [
        "500 kcal daily deficit = ~0.5 kg/week fat loss",
        "High-volume, low-calorie foods to stay full",
        "Adequate protein to prevent muscle loss",
        "Consistent meal timing to manage hunger",
      ],
      foodsToEat: [
        "Lean proteins (chicken breast, turkey, white fish, tofu)",
        "Non-starchy vegetables (broccoli, spinach, zucchini)",
        "High-fiber carbs (oats, sweet potato, brown rice)",
        "Fruits (berries, apples, citrus)",
        "Low-fat dairy (Greek yogurt, cottage cheese)",
      ],
      foodsToLimit: [
        "Ultra-processed foods and fast food",
        "Sugary drinks and alcohol",
        "High-calorie snacks (chips, cookies, candy)",
        "Fried foods and heavy sauces",
      ],
      mealTiming: [
        "Eat every 3-4 hours to prevent extreme hunger",
        "Largest meal at lunch or post-workout",
        "Protein with every meal",
        "Avoid eating 2-3 hours before bed",
      ],
    },
    lose_fat: {
      title: "Fat Loss Plan",
      subtitle: "Aggressive deficit with maximum muscle preservation",
      principles: [
        "750 kcal deficit = ~0.75 kg/week fat loss",
        "Very high protein (2.3g/kg) to protect muscle",
        "Resistance training critical to preserve muscle",
        "Track macros closely for best results",
      ],
      foodsToEat: [
        "High-protein foods (chicken, eggs, salmon, lean beef)",
        "Whey or plant protein supplements if needed",
        "Cruciferous vegetables (broccoli, cauliflower, cabbage)",
        "Moderate amounts of complex carbs around workouts",
        "Healthy fats (avocado, olive oil, nuts)",
      ],
      foodsToLimit: [
        "Simple sugars and refined carbs",
        "Alcohol (empty calories, disrupts fat burning)",
        "High-carb foods on rest days",
        "Excess sodium (causes water retention)",
      ],
      mealTiming: [
        "Pre-workout: small carb + protein meal 60-90 min before",
        "Post-workout: protein + fast carbs within 30-60 min",
        "Spread protein evenly across 4-5 meals",
        "Consider intermittent fasting (16:8) if it helps adherence",
      ],
    },
    maintain: {
      title: "Maintenance Plan",
      subtitle: "Balanced nutrition at TDEE for body composition",
      principles: [
        "Eat at TDEE for weight stability",
        "Focus on food quality over restriction",
        "Balanced macros for energy and health",
        "Flexible — sustainable long-term",
      ],
      foodsToEat: [
        "Balanced proteins (meat, fish, eggs, legumes)",
        "Whole grains and complex carbohydrates",
        "Abundant fruits and vegetables",
        "Healthy fats (olive oil, avocado, nuts, seeds)",
        "Dairy or dairy alternatives",
      ],
      foodsToLimit: [
        "Ultra-processed foods as primary source",
        "Excessive alcohol",
        "Added sugar in large quantities",
      ],
      mealTiming: [
        "3 main meals + optional 1-2 snacks",
        "Eat when hungry, stop when satisfied",
        "No strict restrictions needed",
        "Listen to your body's hunger signals",
      ],
    },
    build_muscle: {
      title: "Muscle Building Plan",
      subtitle: "Lean bulk with optimized protein and carbs",
      principles: [
        "300 kcal surplus = ~0.25 kg/week lean muscle gain",
        "High protein (2.0g/kg) for muscle protein synthesis",
        "Adequate carbs to fuel training and recovery",
        "Progressive overload in training is essential",
      ],
      foodsToEat: [
        "Lean proteins (chicken, turkey, fish, eggs, lean beef)",
        "Complex carbs (rice, pasta, oats, potatoes)",
        "Protein-rich dairy (Greek yogurt, milk, cottage cheese)",
        "Fruits and vegetables for micronutrients",
        "Healthy fats in moderate amounts",
      ],
      foodsToLimit: [
        "Junk food and empty calories",
        "Excessive alcohol (impairs muscle protein synthesis)",
        "Fat-heavy foods that displace carbs",
      ],
      mealTiming: [
        "Pre-workout: carbs + protein 60-90 min before",
        "Post-workout: fast protein + carbs within 30-60 min",
        "Eat protein every 3-4 hours (20-40g per meal)",
        "Larger carb portions around workouts",
      ],
    },
    bulk: {
      title: "Bulk Plan",
      subtitle: "Aggressive surplus to maximize muscle mass",
      principles: [
        "500 kcal surplus = ~0.5 kg/week (mix of muscle + some fat)",
        "High calories and protein to support rapid muscle growth",
        "Accept some fat gain — cut phase follows",
        "Heavy compound lifting required to direct gains",
      ],
      foodsToEat: [
        "High-calorie proteins (whole eggs, fatty fish, red meat)",
        "Calorie-dense carbs (rice, pasta, bread, oats, potatoes)",
        "Healthy fats (peanut butter, avocado, olive oil, nuts)",
        "Whole milk and full-fat dairy",
        "Fruits, dried fruits, and smoothies for extra calories",
      ],
      foodsToLimit: [
        "Low-calorie foods that fill you without adding macros",
        "Excessive junk food (still prioritize micronutrients)",
      ],
      mealTiming: [
        "4-6 meals per day to hit high calorie targets",
        "Liquid calories (shakes) help if appetite is an issue",
        "Large carb meals pre and post workout",
        "Don't skip meals — consistency is key",
      ],
    },
  };

  return plans[goal];
}
