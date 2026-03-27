import { getAuthUserId } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { z } from "zod";

const mealItemSchema = z.object({
  name: z.string().min(1),
  grams: z.number().positive(),
  calories: z.number().min(0),
  protein: z.number().min(0),
  carbs: z.number().min(0),
  fat: z.number().min(0),
  confidence: z.number().min(0).max(1).default(0.8),
  caloriesPer100g: z.number().min(0).default(0),
  proteinPer100g: z.number().min(0).default(0),
  carbsPer100g: z.number().min(0).default(0),
  fatPer100g: z.number().min(0).default(0),
});

const createMealSchema = z.object({
  imageData: z.string().optional(),
  category: z.enum(["breakfast", "lunch", "dinner", "snack", "general"]).default("general"),
  name: z.string().optional(),
  notes: z.string().optional(),
  loggedAt: z.string().optional(),
  items: z.array(mealItemSchema).min(1, "At least one food item is required"),
});

// GET /api/meals - list meals for the current user
export async function GET(request: NextRequest) {
  try {
    

    // Use demo user if not authenticated
    const effectiveUserId = await getAuthUserId();

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "20");
    const page = parseInt(searchParams.get("page") || "1");
    const date = searchParams.get("date"); // YYYY-MM-DD format

    const where: { userId: string; loggedAt?: { gte: Date; lte: Date } } = { userId: effectiveUserId };

    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      where.loggedAt = { gte: startOfDay, lte: endOfDay };
    }

    const [meals, total] = await Promise.all([
      prisma.meal.findMany({
        where,
        include: { items: true },
        orderBy: { loggedAt: "desc" },
        take: limit,
        skip: (page - 1) * limit,
      }),
      prisma.meal.count({ where }),
    ]);

    return NextResponse.json({ meals, total, page, limit });
  } catch (error) {
    console.error("Error fetching meals:", error);
    return NextResponse.json({ error: "Failed to fetch meals" }, { status: 500 });
  }
}

// POST /api/meals - save a new meal
export async function POST(request: NextRequest) {
  try {
    
    const effectiveUserId = await getAuthUserId();

    const body = await request.json();
    const data = createMealSchema.parse(body);

    // Calculate totals from items
    const totalCalories = data.items.reduce((sum, item) => sum + item.calories, 0);
    const totalProtein = data.items.reduce((sum, item) => sum + item.protein, 0);
    const totalCarbs = data.items.reduce((sum, item) => sum + item.carbs, 0);
    const totalFat = data.items.reduce((sum, item) => sum + item.fat, 0);
    const totalGrams = data.items.reduce((sum, item) => sum + item.grams, 0);

    const meal = await prisma.meal.create({
      data: {
        userId: effectiveUserId,
        imageData: data.imageData,
        category: data.category,
        name: data.name,
        notes: data.notes,
        loggedAt: data.loggedAt ? new Date(data.loggedAt) : new Date(),
        totalCalories,
        totalProtein,
        totalCarbs,
        totalFat,
        totalGrams,
        items: {
          create: data.items.map((item) => ({
            name: item.name,
            grams: item.grams,
            calories: item.calories,
            protein: item.protein,
            carbs: item.carbs,
            fat: item.fat,
            confidence: item.confidence,
            caloriesPer100g: item.caloriesPer100g,
            proteinPer100g: item.proteinPer100g,
            carbsPer100g: item.carbsPer100g,
            fatPer100g: item.fatPer100g,
          })),
        },
      },
      include: { items: true },
    });

    return NextResponse.json(meal, { status: 201 });
  } catch (error) {
    console.error("Error creating meal:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid meal data", details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json({ error: "Failed to save meal" }, { status: 500 });
  }
}
