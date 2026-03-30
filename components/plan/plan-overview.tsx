"use client";

import { UserProfileData } from "@/types";
import {
  calculateNutritionPlan,
  GOAL_INFO,
  ACTIVITY_LABELS,
  getDietPlanDetails,
  getBMI,
  type FitnessGoal,
  type ActivityLevel,
  type Gender,
} from "@/lib/nutrition-calc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Target, Flame, Dumbbell, Info } from "lucide-react";

interface PlanOverviewProps {
  profile: UserProfileData;
}

export function PlanOverview({ profile }: PlanOverviewProps) {
  const plan = calculateNutritionPlan({
    gender: profile.gender as Gender,
    age: profile.age,
    heightCm: profile.heightCm,
    weightKg: profile.weightKg,
    activityLevel: profile.activityLevel as ActivityLevel,
    goal: profile.goal as FitnessGoal,
  });

  const goalInfo = GOAL_INFO[profile.goal as FitnessGoal];
  const bmi = getBMI(profile.weightKg, profile.heightCm);
  const dietDetails = getDietPlanDetails(profile.goal as FitnessGoal);
  const totalMacroCalories = plan.proteinCalories + plan.carbsCalories + plan.fatCalories;

  return (
    <div className="space-y-5">
      {/* Goal banner */}
      <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-5 text-white shadow-lg">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-green-100 text-sm font-medium">Your Goal</p>
            <h2 className="text-2xl font-bold mt-0.5 flex items-center gap-2">
              <span>{goalInfo.emoji}</span> {goalInfo.label}
            </h2>
            <p className="text-green-100 text-sm mt-1">{goalInfo.description}</p>
          </div>
          <div className="text-right">
            <p className="text-green-100 text-xs">Expected</p>
            <p className="text-white font-bold">{goalInfo.weeklyChange}</p>
          </div>
        </div>

        {/* Key numbers */}
        <div className="grid grid-cols-3 gap-2 mt-4">
          <div className="bg-white/15 rounded-xl p-3 backdrop-blur-sm text-center">
            <p className="text-2xl font-bold">{plan.bmr.toLocaleString()}</p>
            <p className="text-green-100 text-xs mt-0.5">BMR (kcal)</p>
          </div>
          <div className="bg-white/20 rounded-xl p-3 backdrop-blur-sm text-center border border-white/30">
            <p className="text-2xl font-bold">{Math.round(plan.targetCalories).toLocaleString()}</p>
            <p className="text-green-100 text-xs mt-0.5">Target (kcal)</p>
          </div>
          <div className="bg-white/15 rounded-xl p-3 backdrop-blur-sm text-center">
            <p className="text-2xl font-bold">{plan.tdee.toLocaleString()}</p>
            <p className="text-green-100 text-xs mt-0.5">TDEE (kcal)</p>
          </div>
        </div>
      </div>

      {/* Body stats */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Your Body Stats
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-muted/40 rounded-xl">
              <p className="text-xs text-muted-foreground">Height</p>
              <p className="font-semibold mt-0.5">
                {Math.round(profile.heightCm)} cm
                <span className="text-xs text-muted-foreground ml-1">
                  ({Math.floor(profile.heightCm / 30.48)}′{Math.round((profile.heightCm % 30.48) / 2.54)}″)
                </span>
              </p>
            </div>
            <div className="p-3 bg-muted/40 rounded-xl">
              <p className="text-xs text-muted-foreground">Weight</p>
              <p className="font-semibold mt-0.5">
                {profile.weightKg} kg
                <span className="text-xs text-muted-foreground ml-1">
                  ({Math.round(profile.weightKg * 2.20462)} lbs)
                </span>
              </p>
            </div>
            <div className="p-3 bg-muted/40 rounded-xl">
              <p className="text-xs text-muted-foreground">BMI</p>
              <p className={cn("font-semibold mt-0.5", bmi.color)}>
                {bmi.bmi} <span className="text-xs font-normal">— {bmi.category}</span>
              </p>
            </div>
            <div className="p-3 bg-muted/40 rounded-xl">
              <p className="text-xs text-muted-foreground">Activity</p>
              <p className="font-semibold mt-0.5 text-sm">
                {ACTIVITY_LABELS[profile.activityLevel as ActivityLevel]}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Daily macro targets */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
            <Target className="w-4 h-4" />
            Daily Macro Targets
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Macro distribution bar */}
          <div className="h-4 rounded-full overflow-hidden flex">
            <div
              className="bg-blue-500 h-full transition-all"
              style={{ width: `${plan.proteinPercent}%` }}
            />
            <div
              className="bg-yellow-500 h-full transition-all"
              style={{ width: `${plan.carbsPercent}%` }}
            />
            <div
              className="bg-red-500 h-full transition-all rounded-r-full"
              style={{ width: `${plan.fatPercent}%` }}
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              {
                label: "Protein",
                grams: plan.proteinGrams,
                calories: plan.proteinCalories,
                percent: plan.proteinPercent,
                color: "text-blue-600",
                bg: "bg-blue-50 dark:bg-blue-950/30",
                dot: "bg-blue-500",
              },
              {
                label: "Carbs",
                grams: plan.carbsGrams,
                calories: plan.carbsCalories,
                percent: plan.carbsPercent,
                color: "text-yellow-600",
                bg: "bg-yellow-50 dark:bg-yellow-950/30",
                dot: "bg-yellow-500",
              },
              {
                label: "Fat",
                grams: plan.fatGrams,
                calories: plan.fatCalories,
                percent: plan.fatPercent,
                color: "text-red-500",
                bg: "bg-red-50 dark:bg-red-950/30",
                dot: "bg-red-500",
              },
            ].map((macro) => (
              <div key={macro.label} className={cn("p-3 rounded-xl text-center", macro.bg)}>
                <div className="flex items-center justify-center gap-1 mb-1">
                  <div className={cn("w-2 h-2 rounded-full", macro.dot)} />
                  <span className="text-xs text-muted-foreground">{macro.label}</span>
                </div>
                <p className={cn("text-xl font-bold", macro.color)}>{macro.grams}g</p>
                <p className="text-xs text-muted-foreground">{macro.calories} kcal · {macro.percent}%</p>
              </div>
            ))}
          </div>

          <div className="flex items-start gap-2 p-3 bg-muted/40 rounded-xl">
            <Info className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground">
              Protein: {(plan.proteinGrams / profile.weightKg).toFixed(1)}g/kg ·
              Total macro calories: {totalMacroCalories.toLocaleString()} kcal
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Diet plan details */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
            <Flame className="w-4 h-4" />
            {dietDetails.title}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">{dietDetails.subtitle}</p>

          <div className="space-y-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-foreground mb-2">Key principles</p>
              <div className="space-y-1.5">
                {dietDetails.principles.map((p, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                    <p className="text-sm text-muted-foreground">{p}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-foreground mb-2">Foods to eat</p>
              <div className="space-y-1.5">
                {dietDetails.foodsToEat.map((f, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="text-green-600 text-sm mt-0.5">✓</span>
                    <p className="text-sm text-muted-foreground">{f}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-foreground mb-2">Foods to limit</p>
              <div className="space-y-1.5">
                {dietDetails.foodsToLimit.map((f, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="text-red-500 text-sm mt-0.5">✗</span>
                    <p className="text-sm text-muted-foreground">{f}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Meal timing */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
            <Dumbbell className="w-4 h-4" />
            Meal Timing Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {dietDetails.mealTiming.map((tip, i) => (
              <div key={i} className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-muted/40 transition-colors">
                <Badge variant="secondary" className="text-xs flex-shrink-0 mt-0.5">
                  {i + 1}
                </Badge>
                <p className="text-sm text-muted-foreground">{tip}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
