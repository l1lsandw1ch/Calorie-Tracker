import { getAuthUserId } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/db";

// GET /api/daily-summary?date=YYYY-MM-DD
export async function GET(request: NextRequest) {
  try {
    
    const effectiveUserId = await getAuthUserId();

    const { searchParams } = new URL(request.url);
    const dateParam = searchParams.get("date");

    // Default to today
    const date = dateParam ? new Date(dateParam) : new Date();
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const meals = await prisma.meal.findMany({
      where: {
        userId: effectiveUserId,
        loggedAt: { gte: startOfDay, lte: endOfDay },
      },
      select: {
        totalCalories: true,
        totalProtein: true,
        totalCarbs: true,
        totalFat: true,
        category: true,
        loggedAt: true,
      },
    });

    const summary = {
      date: date.toISOString().split("T")[0],
      totalCalories: meals.reduce((sum, m) => sum + m.totalCalories, 0),
      totalProtein: meals.reduce((sum, m) => sum + m.totalProtein, 0),
      totalCarbs: meals.reduce((sum, m) => sum + m.totalCarbs, 0),
      totalFat: meals.reduce((sum, m) => sum + m.totalFat, 0),
      mealCount: meals.length,
      mealsByCategory: {
        breakfast: meals.filter((m) => m.category === "breakfast").length,
        lunch: meals.filter((m) => m.category === "lunch").length,
        dinner: meals.filter((m) => m.category === "dinner").length,
        snack: meals.filter((m) => m.category === "snack").length,
        general: meals.filter((m) => m.category === "general").length,
      },
    };

    return NextResponse.json(summary);
  } catch (error) {
    console.error("Error fetching daily summary:", error);
    return NextResponse.json({ error: "Failed to fetch summary" }, { status: 500 });
  }
}
