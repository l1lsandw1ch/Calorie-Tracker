"use client";

import Link from "next/link";
import { MealWithItems } from "@/types";
import { formatCalories, getMealCategoryIcon, getMealCategoryLabel, formatTime } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Utensils } from "lucide-react";

interface RecentMealsProps {
  meals: MealWithItems[];
}

export function RecentMeals({ meals }: RecentMealsProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Today&apos;s Meals</CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/history" className="text-xs text-muted-foreground flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {meals.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
              <Utensils className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">No meals logged today</p>
            <Button size="sm" className="mt-3" asChild>
              <Link href="/scan">Log your first meal</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {meals.map((meal) => (
              <div
                key={meal.id}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors group"
              >
                {/* Meal image or icon */}
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-muted flex-shrink-0 flex items-center justify-center">
                  {meal.imageData ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={`data:image/jpeg;base64,${meal.imageData}`}
                      alt={meal.name || "Meal"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xl">
                      {getMealCategoryIcon(meal.category)}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">
                    {meal.name || getMealCategoryLabel(meal.category)}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-muted-foreground">
                      {meal.items.length} items
                    </span>
                    <span className="text-muted-foreground text-xs">·</span>
                    <span className="text-xs text-muted-foreground">
                      {formatTime(meal.loggedAt)}
                    </span>
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <p className="font-semibold text-sm text-primary">
                    {formatCalories(meal.totalCalories)} kcal
                  </p>
                  <p className="text-xs text-muted-foreground">
                    P: {Math.round(meal.totalProtein)}g
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
