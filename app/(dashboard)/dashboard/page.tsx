"use client";

import { useEffect, useState } from "react";
import { CalorieCard } from "@/components/dashboard/calorie-card";
import { MacroRing } from "@/components/dashboard/macro-ring";
import { WeeklyChart } from "@/components/dashboard/weekly-chart";
import { RecentMeals } from "@/components/dashboard/recent-meals";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { MealWithItems, UserSettingsData, WeeklyChartData } from "@/types";
import { formatDate } from "@/lib/utils";
import { Camera, TrendingUp } from "lucide-react";
import Link from "next/link";

interface DailySummary {
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  mealCount: number;
}

export default function DashboardPage() {
  const [summary, setSummary] = useState<DailySummary | null>(null);
  const [settings, setSettings] = useState<UserSettingsData | null>(null);
  const [weeklyData, setWeeklyData] = useState<WeeklyChartData[]>([]);
  const [todayMeals, setTodayMeals] = useState<MealWithItems[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const today = new Date().toISOString().split("T")[0];

        const [summaryRes, settingsRes, weeklyRes, mealsRes] = await Promise.all([
          fetch(`/api/daily-summary?date=${today}`),
          fetch("/api/settings"),
          fetch("/api/weekly-summary"),
          fetch(`/api/meals?date=${today}&limit=10`),
        ]);

        const [summaryData, settingsData, weeklyChartData, mealsData] = await Promise.all([
          summaryRes.json(),
          settingsRes.json(),
          weeklyRes.json(),
          mealsRes.json(),
        ]);

        setSummary(summaryData);
        setSettings(settingsData);
        setWeeklyData(weeklyChartData);
        setTodayMeals(mealsData.meals || []);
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

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{today}</p>
        </div>
        <Button variant="gradient" size="sm" asChild>
          <Link href="/scan">
            <Camera className="w-4 h-4" />
            Log Meal
          </Link>
        </Button>
      </div>

      {/* Calorie ring card */}
      <CalorieCard consumed={consumed} goal={goal} />

      {/* Macro rings */}
      <Card>
        <CardContent className="p-5">
          <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
            Macronutrients
          </p>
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

      {/* Weekly chart */}
      {weeklyData.length > 0 && (
        <WeeklyChart data={weeklyData} calorieGoal={goal} />
      )}

      {/* Today's meals */}
      <RecentMeals meals={todayMeals} />

      {/* Quick scan CTA if no meals today */}
      {todayMeals.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="p-6 flex flex-col items-center text-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 flex items-center justify-center">
              <TrendingUp className="w-7 h-7 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="font-semibold">Start tracking today</p>
              <p className="text-sm text-muted-foreground mt-1">
                Log your first meal to see your nutrition data here
              </p>
            </div>
            <Button variant="gradient" asChild>
              <Link href="/scan">
                <Camera className="w-4 h-4" />
                Scan a Meal
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-4 w-24 mt-1" />
        </div>
        <Skeleton className="h-9 w-24" />
      </div>
      <Skeleton className="h-48 w-full rounded-2xl" />
      <Skeleton className="h-40 w-full rounded-xl" />
      <Skeleton className="h-56 w-full rounded-xl" />
      <Skeleton className="h-48 w-full rounded-xl" />
    </div>
  );
}
