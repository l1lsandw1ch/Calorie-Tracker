import { getAuthUserId } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { z } from "zod";
import { calculateBMR, calculateTDEE, calculateTargetCalories } from "@/lib/nutrition-calc";
import type { ActivityLevel, FitnessGoal, Gender } from "@/lib/nutrition-calc";

const profileSchema = z.object({
  name: z.string().optional(),
  gender: z.enum(["male", "female"]),
  age: z.number().min(10).max(120),
  heightCm: z.number().min(100).max(250),
  weightKg: z.number().min(20).max(300),
  bodyFatPercent: z.number().min(1).max(70).optional().nullable(),
  goal: z.enum(["lose_weight", "lose_fat", "maintain", "build_muscle", "bulk"]),
  activityLevel: z.enum([
    "sedentary",
    "lightly_active",
    "moderately_active",
    "very_active",
    "extra_active",
  ]),
  onboardingDone: z.boolean().optional(),
});

// GET /api/profile
export async function GET() {
  try {
    const userId = await getAuthUserId();

    const profile = await prisma.userProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      return NextResponse.json(null);
    }

    return NextResponse.json(profile);
  } catch (error) {
    console.error("Error fetching profile:", error);
    return NextResponse.json({ error: "Failed to fetch profile" }, { status: 500 });
  }
}

// PUT /api/profile — create or update profile, recalculate nutrition values
export async function PUT(request: NextRequest) {
  try {
    const userId = await getAuthUserId();
    const body = await request.json();
    const data = profileSchema.parse(body);

    // Recalculate BMR, TDEE, target calories whenever profile changes
    const bmr = calculateBMR(data.gender as Gender, data.weightKg, data.heightCm, data.age);
    const tdee = calculateTDEE(bmr, data.activityLevel as ActivityLevel);
    const targetCalories = calculateTargetCalories(tdee, data.goal as FitnessGoal);

    const profile = await prisma.userProfile.upsert({
      where: { userId },
      update: {
        ...data,
        bmr,
        tdee,
        targetCalories,
        onboardingDone: data.onboardingDone ?? true,
      },
      create: {
        userId,
        ...data,
        bmr,
        tdee,
        targetCalories,
        onboardingDone: data.onboardingDone ?? true,
      },
    });

    // Also sync the calorie/macro goals in UserSettings to match the plan
    const { calculateMacros } = await import("@/lib/nutrition-calc");
    const macros = calculateMacros(data.weightKg, data.goal as FitnessGoal, targetCalories);

    await prisma.userSettings.upsert({
      where: { userId },
      update: {
        calorieGoal: Math.round(targetCalories),
        proteinGoal: macros.protein,
        carbsGoal: macros.carbs,
        fatGoal: macros.fat,
      },
      create: {
        userId,
        calorieGoal: Math.round(targetCalories),
        proteinGoal: macros.protein,
        carbsGoal: macros.carbs,
        fatGoal: macros.fat,
        waterGoalMl: 2500,
      },
    });

    return NextResponse.json(profile);
  } catch (error) {
    console.error("Error updating profile:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid profile data", details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: "Failed to save profile" }, { status: 500 });
  }
}
