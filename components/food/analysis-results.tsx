"use client";

import { useState } from "react";
import { EditableMealItem, MealCategory } from "@/types";
import { FoodItemEditor } from "./food-item-editor";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  Save,
  AlertCircle,
  Info,
} from "lucide-react";
import { formatCalories, formatMacro } from "@/lib/utils";

interface AnalysisResultsProps {
  items: EditableMealItem[];
  analysisNotes?: string;
  onItemsChange: (items: EditableMealItem[]) => void;
  onSave: (category: MealCategory, name: string) => void;
  isSaving: boolean;
}

const EMPTY_ITEM: EditableMealItem = {
  name: "New Food Item",
  grams: 100,
  calories: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
  confidence: 1,
  caloriesPer100g: 0,
  proteinPer100g: 0,
  carbsPer100g: 0,
  fatPer100g: 0,
};

export function AnalysisResults({
  items,
  analysisNotes,
  onItemsChange,
  onSave,
  isSaving,
}: AnalysisResultsProps) {
  const [category, setCategory] = useState<MealCategory>("general");
  const [mealName, setMealName] = useState("");

  // Derived totals from items
  const totals = items.reduce(
    (acc, item) => ({
      calories: acc.calories + item.calories,
      protein: acc.protein + item.protein,
      carbs: acc.carbs + item.carbs,
      fat: acc.fat + item.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const hasLowConfidence = items.some((item) => item.confidence < 0.65);

  const handleUpdate = (index: number, updated: EditableMealItem) => {
    const newItems = [...items];
    newItems[index] = updated;
    onItemsChange(newItems);
  };

  const handleRemove = (index: number) => {
    onItemsChange(items.filter((_, i) => i !== index));
  };

  const handleAddItem = () => {
    onItemsChange([...items, { ...EMPTY_ITEM }]);
  };

  return (
    <div className="space-y-4">
      {/* Low confidence warning */}
      {hasLowConfidence && (
        <div className="flex items-start gap-3 p-3 bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-800 rounded-xl">
          <AlertCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium text-yellow-800 dark:text-yellow-300">
              Some items have low confidence
            </p>
            <p className="text-yellow-700 dark:text-yellow-400 text-xs mt-0.5">
              Please review and correct the detected food items and portions.
            </p>
          </div>
        </div>
      )}

      {/* Meal total summary */}
      <Card className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <CardContent className="p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            Meal Total
          </p>
          <div className="grid grid-cols-4 gap-3">
            <div className="text-center">
              <p className="text-xl font-bold text-foreground">
                {formatCalories(totals.calories)}
              </p>
              <p className="text-xs text-muted-foreground">kcal</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold text-blue-600">
                {formatMacro(totals.protein)}
              </p>
              <p className="text-xs text-muted-foreground">Protein</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold text-yellow-600">
                {formatMacro(totals.carbs)}
              </p>
              <p className="text-xs text-muted-foreground">Carbs</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold text-red-500">
                {formatMacro(totals.fat)}
              </p>
              <p className="text-xs text-muted-foreground">Fat</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Food items list */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center justify-between">
            <span>Detected Foods ({items.length})</span>
            <Button variant="ghost" size="sm" onClick={handleAddItem} className="gap-1">
              <Plus className="w-3.5 h-3.5" />
              Add item
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {items.map((item, index) => (
            <FoodItemEditor
              key={index}
              item={item}
              index={index}
              onUpdate={handleUpdate}
              onRemove={handleRemove}
            />
          ))}
          {items.length === 0 && (
            <div className="text-center py-6 text-sm text-muted-foreground">
              No food items. Click &quot;Add item&quot; to add manually.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Analysis notes */}
      {analysisNotes && (
        <div className="flex items-start gap-2 p-3 bg-muted/50 rounded-xl text-xs text-muted-foreground">
          <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
          <p>{analysisNotes}</p>
        </div>
      )}

      {/* Disclaimer */}
      <div className="text-xs text-muted-foreground text-center px-4">
        Nutritional values are AI estimates and may not be 100% accurate.
        Edit any values above before saving.
      </div>

      {/* Save section */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Meal category</Label>
              <Select
                value={category}
                onValueChange={(v) => setCategory(v as MealCategory)}
              >
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="breakfast">🌅 Breakfast</SelectItem>
                  <SelectItem value="lunch">☀️ Lunch</SelectItem>
                  <SelectItem value="dinner">🌙 Dinner</SelectItem>
                  <SelectItem value="snack">🍎 Snack</SelectItem>
                  <SelectItem value="general">🍽️ General</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Meal name (optional)</Label>
              <Input
                placeholder="e.g. Chicken salad"
                value={mealName}
                onChange={(e) => setMealName(e.target.value)}
                className="h-9 text-sm"
              />
            </div>
          </div>
          <Button
            className="w-full gap-2"
            size="lg"
            onClick={() => onSave(category, mealName)}
            disabled={isSaving || items.length === 0}
          >
            {isSaving ? (
              <>
                <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Meal to Log
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
