import { getAuthUserId } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/db";

// DELETE /api/meals/[id] - delete a meal
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    
    const effectiveUserId = await getAuthUserId();
    const { id } = await params;

    // Verify ownership before deletion
    const meal = await prisma.meal.findUnique({
      where: { id },
      select: { userId: true },
    });

    if (!meal) {
      return NextResponse.json({ error: "Meal not found" }, { status: 404 });
    }

    if (meal.userId !== effectiveUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await prisma.meal.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting meal:", error);
    return NextResponse.json({ error: "Failed to delete meal" }, { status: 500 });
  }
}

// GET /api/meals/[id] - get a single meal
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    
    const effectiveUserId = await getAuthUserId();
    const { id } = await params;

    const meal = await prisma.meal.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!meal) {
      return NextResponse.json({ error: "Meal not found" }, { status: 404 });
    }

    if (meal.userId !== effectiveUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    return NextResponse.json(meal);
  } catch (error) {
    console.error("Error fetching meal:", error);
    return NextResponse.json({ error: "Failed to fetch meal" }, { status: 500 });
  }
}
