import { getAuthUserId } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/db";

// GET /api/weekly-summary - last 7 days of nutrition data for charts
export async function GET() {
  try {
    
    const effectiveUserId = await getAuthUserId();

    // Get the last 7 days
    const days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date;
    });

    const startDate = new Date(days[0]);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(days[6]);
    endDate.setHours(23, 59, 59, 999);

    const meals = await prisma.meal.findMany({
      where: {
        userId: effectiveUserId,
        loggedAt: { gte: startDate, lte: endDate },
      },
      select: {
        totalCalories: true,
        totalProtein: true,
        totalCarbs: true,
        totalFat: true,
        loggedAt: true,
      },
    });

    // Group by day
    const weeklyData = days.map((day) => {
      const dayStart = new Date(day);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(day);
      dayEnd.setHours(23, 59, 59, 999);

      const dayMeals = meals.filter((m) => {
        const mealDate = new Date(m.loggedAt);
        return mealDate >= dayStart && mealDate <= dayEnd;
      });

      return {
        day: day.toLocaleDateString("en-US", { weekday: "short" }),
        date: day.toISOString().split("T")[0],
        calories: Math.round(dayMeals.reduce((sum, m) => sum + m.totalCalories, 0)),
        protein: Math.round(dayMeals.reduce((sum, m) => sum + m.totalProtein, 0)),
        carbs: Math.round(dayMeals.reduce((sum, m) => sum + m.totalCarbs, 0)),
        fat: Math.round(dayMeals.reduce((sum, m) => sum + m.totalFat, 0)),
      };
    });

    return NextResponse.json(weeklyData);
  } catch (error) {
    console.error("Error fetching weekly summary:", error);
    return NextResponse.json({ error: "Failed to fetch weekly data" }, { status: 500 });
  }
}
