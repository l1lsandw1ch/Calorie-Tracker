import { getAuthUserId } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { z } from "zod";

const settingsSchema = z.object({
  calorieGoal: z.number().min(500).max(10000).default(2000),
  proteinGoal: z.number().min(0).max(500).default(150),
  carbsGoal: z.number().min(0).max(1000).default(250),
  fatGoal: z.number().min(0).max(300).default(65),
});

// GET /api/settings - get user settings
export async function GET() {
  try {
    
    const effectiveUserId = await getAuthUserId();

    let settings = await prisma.userSettings.findUnique({
      where: { userId: effectiveUserId },
    });

    // Create default settings if they don't exist
    if (!settings) {
      settings = await prisma.userSettings.create({
        data: {
          userId: effectiveUserId,
          calorieGoal: 2000,
          proteinGoal: 150,
          carbsGoal: 250,
          fatGoal: 65,
        },
      });
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Error fetching settings:", error);
    // Return defaults if DB fails
    return NextResponse.json({
      calorieGoal: 2000,
      proteinGoal: 150,
      carbsGoal: 250,
      fatGoal: 65,
    });
  }
}

// PUT /api/settings - update user settings
export async function PUT(request: NextRequest) {
  try {
    
    const effectiveUserId = await getAuthUserId();

    const body = await request.json();
    const data = settingsSchema.parse(body);

    const settings = await prisma.userSettings.upsert({
      where: { userId: effectiveUserId },
      update: data,
      create: { userId: effectiveUserId, ...data },
    });

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Error updating settings:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid settings data", details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
  }
}
