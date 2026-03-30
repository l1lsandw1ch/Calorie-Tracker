"use client";

import { useEffect, useState } from "react";
import { CalorieCard } from "@/components/dashboard/calorie-card";
import { MacroRing } from "@/components/dashboard/macro-ring";
import { WeeklyChart } from "@/components/dashboard/weekly-chart";
import { RecentMeals } from "@/components/dashboard/recent-meals";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { MealWithItems, UserSettingsData, WeeklyChartData, UserProfileData } from "@/types";
import { formatDate, formatCalories, getMealCategoryIcon } from "@/lib/utils";
import { GOAL_INFO, type FitnessGoal } from "@/lib/nutrition-calc";
import { Camera, TrendingUp, Zap, ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface DailySummary {
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  mealCount: number;
  mealsByCategory: Record<string, number>;
}

export default function DashboardPage() {
  const [summary, setSummary] = useState<DailySummary | null>(null);
  const [settings, setSettings] = useState<UserSettingsData | null>(null);
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [weeklyData, setWeeklyData] = useState<WeeklyChartData[]>([]);
  const [todayMeals, setTodayMeals] = useState<MealWithItems[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const today = new Date().toISOString().split("T")[0];

        const [summaryRes, settingsRes, weeklyRes, mealsRes, profileRes] = await Promise.all([
          fetch(`/api/daily-summary?date=${today}`),
          fetch("/api/settings"),
          fetch("/api/weekly-summary"),
          fetch(`/api/meals?date=${today}&limit=10`),
          fetch("/api/profile"),
        ]);

        const [summaryData, settingsData, weeklyChartData, mealsData, profileData] =
          await Promise.all([
            summaryRes.json(),
            settingsRes.json(),
            weeklyRes.json(),
            mealsRes.json(),
            profileRes.json(),
          ]);

        setSummary(summaryData);
        setSettings(settingsData);
        setWeeklyData(weeklyChartData);
        setTodayMeals(mealsData.meals || []);
        setProfile(profileData);
      } catch (error) {
        console.error("Failed to load dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, []);

  const today = formatDate(new Date());

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const consumed = summary?.totalCalories || 0;
  const goal = settings?.calorieGoal || 2000;
  const goalInfo = profile ? GOAL_INFO[profile.goal as FitnessGoal] : null;

  // Meal category breakdown for today
  const categoryBreakdown = summary?.mealsByCategory || {};
  const mealCategories = [
    { key: "breakfast", label: "Breakfast" },
    { key: "lunch", label: "Lunch" },
    { key: "dinner", label: "Dinner" },
    { key: "snack", label: "Snack" },
  ].filter(({ key }) => (categoryBreakdown[key] || 0) > 0);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {profile?.name ? `Hey, ${profile.name} 👋` : "Dashboard"}
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">{today}</p>
        </div>
        <Button variant="gradient" size="sm" asChild>
          <Link href="/scan">
            <Camera className="w-4 h-4" />
            Log Meal
          </Link>
        </Button>
      </div>

      {/* Goal badge */}
      {goalInfo && (
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1.5 py-1 px-3">
            <span>{goalInfo.emoji}</span>
            <span className="font-medium">{goalInfo.label}</span>
          </Badge>
          <span className="text-xs text-muted-foreground">{goalInfo.weeklyChange}</span>
          <Link
            href="/plan"
            className="text-xs text-primary hover:underline flex items-center gap-0.5 ml-auto"
          >
            View plan <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      )}

      {/* Calorie ring card */}
      <CalorieCard consumed={consumed} goal={goal} />

      {/* Macro rings */}
      <Card>
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              Macronutrients
            </p>
            <p className="text-xs text-muted-foreground">Daily targets</p>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <MacroRing
              label="Protein"
              current={summary?.totalProtein || 0}
              goal={settings?.proteinGoal || 150}
              color="#3b82f6"
            />
            <MacroRing
              label="Carbs"
              current={summary?.totalCarbs || 0}
              goal={settings?.carbsGoal || 250}
              color="#eab308"
            />
            <MacroRing
              label="Fat"
              current={summary?.totalFat || 0}
              goal={settings?.fatGoal || 65}
              color="#ef4444"
            />
          </div>
        </CardContent>
      </Card>

      {/* Today's meal breakdown by category */}
      {summary && summary.mealCount > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Today&apos;s Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Calories from each meal group */}
            {todayMeals.length > 0 && (() => {
              const byCategory: Record<string, { calories: number; count: number }> = {};
              todayMeals.forEach((meal) => {
                const cat = meal.category;
                if (!byCategory[cat]) byCategory[cat] = { calories: 0, count: 0 };
                byCategory[cat].calories += meal.totalCalories;
                byCategory[cat].count += 1;
              });

              return Object.entries(byCategory).map(([cat, data]) => (
                <div key={cat} className="flex items-center gap-3">
                  <span className="text-lg w-6 text-center">
                    {getMealCategoryIcon(cat)}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium capitalize">{cat}</span>
                      <span className="text-sm text-muted-foreground">
                        {formatCalories(data.calories)} kcal
                      </span>
                    </div>
                    <Progress
                      value={Math.min(100, (data.calories / goal) * 100)}
                      className="h-1.5"
                      indicatorClassName="bg-primary/70"
                    />
                  </div>
                </div>
              ));
            })()}

            {/* Remaining */}
            {consumed < goal && (
              <div className="flex items-center gap-3 pt-1 border-t">
                <span className="text-lg w-6 text-center opacity-40">○</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Remaining</span>
                    <span className="text-sm font-medium text-primary">
                      {formatCalories(goal - consumed)} kcal
                    </span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Quick stats row */}
      {profile && (
        <div className="grid grid-cols-3 gap-3">
          <QuickStat
            label="TDEE"
            value={Math.round(profile.tdee).toLocaleString()}
            unit="kcal"
            icon="⚡"
            color="bg-amber-50 dark:bg-amber-950/30"
          />
          <QuickStat
            label="Target"
            value={Math.round(profile.targetCalories).toLocaleString()}
            unit="kcal"
            icon="🎯"
            color="bg-green-50 dark:bg-green-950/30"
          />
          <QuickStat
            label="BMR"
            value={Math.round(profile.bmr).toLocaleString()}
            unit="kcal"
            icon="💤"
            color="bg-blue-50 dark:bg-blue-950/30"
          />
        </div>
      )}

      {/* Weekly chart */}
      {weeklyData.length > 0 && (
        <WeeklyChart data={weeklyData} calorieGoal={goal} />
      )}

      {/* Today's meals */}
      <RecentMeals meals={todayMeals} />

      {/* Empty state */}
      {todayMeals.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="p-6 flex flex-col items-center text-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 flex items-center justify-center">
              <TrendingUp className="w-7 h-7 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="font-semibold">Start tracking today</p>
              <p className="text-sm text-muted-foreground mt-1">
                Log your first meal to see your nutrition data
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="gradient" asChild>
                <Link href="/scan">
                  <Camera className="w-4 h-4" />
                  Scan a Meal
                </Link>
              </Button>
              {!profile && (
                <Button variant="outline" asChild>
                  <Link href="/onboarding">
                    <Zap className="w-4 h-4" />
                    Get My Plan
                  </Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function QuickStat({
  label,
  value,
  unit,
  icon,
  color,
}: {
  label: string;
  value: string;
  unit: string;
  icon: string;
  color: string;
}) {
  return (
    <div className={cn("p-3 rounded-xl text-center", color)}>
      <span className="text-lg">{icon}</span>
      <p className="font-bold text-sm mt-1">{value}</p>
      <p className="text-[10px] text-muted-foreground">{unit}</p>
      <p className="text-[10px] text-muted-foreground">{label}</p>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-4 w-24 mt-1" />
        </div>
        <Skeleton className="h-9 w-24" />
      </div>
      <Skeleton className="h-48 w-full rounded-2xl" />
      <Skeleton className="h-40 w-full rounded-xl" />
      <Skeleton className="h-32 w-full rounded-xl" />
      <Skeleton className="h-56 w-full rounded-xl" />
      <Skeleton className="h-48 w-full rounded-xl" />
    </div>
  );
}
