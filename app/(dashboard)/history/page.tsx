"use client";

import { useEffect, useState, useCallback } from "react";
import { MealWithItems } from "@/types";
import {
  formatDate,
  formatTime,
  formatCalories,
  getMealCategoryIcon,
  getMealCategoryLabel,
} from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Trash2, Eye, Camera, ChevronDown } from "lucide-react";
import Link from "next/link";
import { toast } from "@/hooks/use-toast";

interface MealsByDate {
  date: string;
  meals: MealWithItems[];
  totalCalories: number;
}

export default function HistoryPage() {
  const [mealsByDate, setMealsByDate] = useState<MealsByDate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [selectedMeal, setSelectedMeal] = useState<MealWithItems | null>(null);

  const loadMeals = useCallback(async (pageNum: number, reset = false) => {
    try {
      const res = await fetch(`/api/meals?limit=15&page=${pageNum}`);
      const data = await res.json();
      const meals: MealWithItems[] = data.meals || [];

      setHasMore(meals.length === 15);

      // Group meals by date
      const grouped: Record<string, MealWithItems[]> = {};
      meals.forEach((meal) => {
        const date = new Date(meal.loggedAt).toLocaleDateString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        });
        if (!grouped[date]) grouped[date] = [];
        grouped[date].push(meal);
      });

      const groupedArray: MealsByDate[] = Object.entries(grouped).map(
        ([date, dateMeals]) => ({
          date,
          meals: dateMeals,
          totalCalories: dateMeals.reduce((sum, m) => sum + m.totalCalories, 0),
        })
      );

      setMealsByDate((prev) =>
        reset ? groupedArray : [...prev, ...groupedArray]
      );
    } catch (error) {
      console.error("Failed to load meals:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMeals(1, true);
  }, [loadMeals]);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    loadMeals(nextPage);
  };

  const handleDelete = async (mealId: string) => {
    try {
      const res = await fetch(`/api/meals/${mealId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");

      setMealsByDate((prev) =>
        prev
          .map((group) => ({
            ...group,
            meals: group.meals.filter((m) => m.id !== mealId),
            totalCalories: group.meals
              .filter((m) => m.id !== mealId)
              .reduce((sum, m) => sum + m.totalCalories, 0),
          }))
          .filter((group) => group.meals.length > 0)
      );

      setSelectedMeal(null);
      toast({ variant: "success", title: "Meal deleted" });
    } catch {
      toast({ variant: "destructive", title: "Failed to delete meal" });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-32" />
        {[1, 2].map((i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-20 w-full rounded-xl" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Meal History</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            All your logged meals
          </p>
        </div>
        <Button variant="gradient" size="sm" asChild>
          <Link href="/scan">
            <Camera className="w-4 h-4" />
            Log Meal
          </Link>
        </Button>
      </div>

      {mealsByDate.length === 0 ? (
        <Card>
          <CardContent className="p-12 flex flex-col items-center text-center gap-4">
            <div className="text-5xl">🍽️</div>
            <div>
              <p className="font-semibold text-lg">No meals logged yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Start by scanning your first meal
              </p>
            </div>
            <Button variant="gradient" asChild>
              <Link href="/scan">Scan a Meal</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {mealsByDate.map((group) => (
            <div key={group.date} className="space-y-3">
              {/* Date header */}
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-muted-foreground">
                  {group.date}
                </h2>
                <span className="text-sm font-medium text-primary">
                  {formatCalories(group.totalCalories)} kcal
                </span>
              </div>

              {/* Meals for this date */}
              {group.meals.map((meal) => (
                <Card key={meal.id} className="food-card overflow-hidden">
                  <CardContent className="p-0">
                    <div className="flex items-stretch">
                      {/* Meal image */}
                      <div className="w-20 h-20 flex-shrink-0 bg-muted flex items-center justify-center overflow-hidden">
                        {meal.imageData ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={`data:image/jpeg;base64,${meal.imageData}`}
                            alt={meal.name || "Meal"}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-3xl">
                            {getMealCategoryIcon(meal.category)}
                          </span>
                        )}
                      </div>

                      {/* Meal info */}
                      <div className="flex-1 p-3 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-medium text-sm truncate">
                              {meal.name ||
                                getMealCategoryLabel(meal.category)}
                            </p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <Badge variant="outline" className="text-[10px] py-0">
                                {getMealCategoryLabel(meal.category)}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {formatTime(meal.loggedAt)}
                              </span>
                            </div>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="font-bold text-sm text-primary">
                              {formatCalories(meal.totalCalories)} kcal
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                          <span>P: {Math.round(meal.totalProtein)}g</span>
                          <span>C: {Math.round(meal.totalCarbs)}g</span>
                          <span>F: {Math.round(meal.totalFat)}g</span>
                          <span>{meal.items.length} items</span>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-1 mt-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs px-2 gap-1"
                            onClick={() => setSelectedMeal(meal)}
                          >
                            <Eye className="w-3 h-3" />
                            Details
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs px-2 gap-1 text-destructive hover:text-destructive"
                            onClick={() => handleDelete(meal.id)}
                          >
                            <Trash2 className="w-3 h-3" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ))}

          {hasMore && (
            <Button
              variant="outline"
              className="w-full gap-2"
              onClick={handleLoadMore}
            >
              <ChevronDown className="w-4 h-4" />
              Load more
            </Button>
          )}
        </>
      )}

      {/* Meal detail dialog */}
      {selectedMeal && (
        <MealDetailDialog
          meal={selectedMeal}
          onClose={() => setSelectedMeal(null)}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}

function MealDetailDialog({
  meal,
  onClose,
  onDelete,
}: {
  meal: MealWithItems;
  onClose: () => void;
  onDelete: (id: string) => void;
}) {
  const totals = {
    calories: meal.totalCalories,
    protein: meal.totalProtein,
    carbs: meal.totalCarbs,
    fat: meal.totalFat,
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {meal.name || getMealCategoryLabel(meal.category)}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Image */}
          {meal.imageData && (
            <div className="rounded-xl overflow-hidden aspect-video">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`data:image/jpeg;base64,${meal.imageData}`}
                alt="Meal"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Meta */}
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <span>{getMealCategoryIcon(meal.category)}</span>
            <span>{getMealCategoryLabel(meal.category)}</span>
            <span>·</span>
            <span>{formatDate(meal.loggedAt)}</span>
            <span>{formatTime(meal.loggedAt)}</span>
          </div>

          {/* Totals */}
          <div className="grid grid-cols-4 gap-2 p-3 bg-muted/50 rounded-xl">
            <div className="text-center">
              <p className="font-bold text-base">{Math.round(totals.calories)}</p>
              <p className="text-xs text-muted-foreground">kcal</p>
            </div>
            <div className="text-center">
              <p className="font-bold text-base text-blue-600">{Math.round(totals.protein)}g</p>
              <p className="text-xs text-muted-foreground">Protein</p>
            </div>
            <div className="text-center">
              <p className="font-bold text-base text-yellow-600">{Math.round(totals.carbs)}g</p>
              <p className="text-xs text-muted-foreground">Carbs</p>
            </div>
            <div className="text-center">
              <p className="font-bold text-base text-red-500">{Math.round(totals.fat)}g</p>
              <p className="text-xs text-muted-foreground">Fat</p>
            </div>
          </div>

          {/* Food items */}
          <div>
            <p className="text-sm font-semibold mb-2">Food Items</p>
            <div className="space-y-2">
              {meal.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 bg-muted/30 rounded-lg"
                >
                  <div>
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {Math.round(item.grams)}g · P: {Math.round(item.protein)}g · C:{" "}
                      {Math.round(item.carbs)}g · F: {Math.round(item.fat)}g
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-primary">
                    {Math.round(item.calories)} kcal
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Delete button */}
          <Button
            variant="destructive"
            className="w-full gap-2"
            onClick={() => onDelete(meal.id)}
          >
            <Trash2 className="w-4 h-4" />
            Delete Meal
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
