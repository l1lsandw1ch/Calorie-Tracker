"use client";

import { useState } from "react";
import { EditableMealItem } from "@/types";
import { recalculateFromGrams, getConfidenceLabel, formatCalories } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, ChevronDown, ChevronUp, Edit2, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface FoodItemEditorProps {
  item: EditableMealItem;
  index: number;
  onUpdate: (index: number, updated: EditableMealItem) => void;
  onRemove: (index: number) => void;
}

export function FoodItemEditor({
  item,
  index,
  onUpdate,
  onRemove,
}: FoodItemEditorProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(item.name);

  const confidence = getConfidenceLabel(item.confidence);

  const handleGramsChange = (grams: number) => {
    if (grams <= 0 || isNaN(grams)) return;

    // Recalculate macros based on new grams
    const recalculated = recalculateFromGrams(grams, {
      caloriesPer100g: item.caloriesPer100g,
      proteinPer100g: item.proteinPer100g,
      carbsPer100g: item.carbsPer100g,
      fatPer100g: item.fatPer100g,
    });

    onUpdate(index, {
      ...item,
      grams,
      calories: recalculated.calories,
      protein: recalculated.protein,
      carbs: recalculated.carbs,
      fat: recalculated.fat,
    });
  };

  const handleNameSave = () => {
    if (nameInput.trim()) {
      onUpdate(index, { ...item, name: nameInput.trim() });
    }
    setIsEditingName(false);
  };

  const handleMacroChange = (field: "calories" | "protein" | "carbs" | "fat", value: number) => {
    onUpdate(index, { ...item, [field]: value });
  };

  return (
    <div className={cn(
      "border rounded-xl overflow-hidden transition-all duration-200",
      item.confidence < 0.65 && "border-yellow-200 dark:border-yellow-800"
    )}>
      {/* Main row */}
      <div className="flex items-center gap-3 p-3">
        {/* Food name */}
        <div className="flex-1 min-w-0">
          {isEditingName ? (
            <div className="flex items-center gap-2">
              <Input
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleNameSave()}
                className="h-8 text-sm"
                autoFocus
              />
              <Button
                size="icon-sm"
                variant="ghost"
                onClick={handleNameSave}
                className="flex-shrink-0"
              >
                <Check className="w-3.5 h-3.5" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <p className="font-medium text-sm truncate">{item.name}</p>
              <button
                onClick={() => {
                  setNameInput(item.name);
                  setIsEditingName(true);
                }}
                className="text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
              >
                <Edit2 className="w-3 h-3" />
              </button>
            </div>
          )}

          <div className="flex items-center gap-2 mt-1">
            <Badge
              variant="outline"
              className={cn("text-[10px] px-1.5 py-0", confidence.color)}
            >
              {confidence.label} confidence
            </Badge>
            <span className="text-xs text-muted-foreground">
              {Math.round(item.calories)} kcal
            </span>
          </div>
        </div>

        {/* Grams input */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <Input
            type="number"
            value={Math.round(item.grams)}
            onChange={(e) => handleGramsChange(parseFloat(e.target.value))}
            className="w-16 h-8 text-sm text-center"
            min="1"
          />
          <span className="text-xs text-muted-foreground">g</span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-muted"
          >
            {isExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
          <button
            onClick={() => onRemove(index)}
            className="p-1.5 text-muted-foreground hover:text-destructive transition-colors rounded-md hover:bg-destructive/10"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Expanded macro details */}
      {isExpanded && (
        <div className="border-t px-3 py-3 bg-muted/30">
          <p className="text-xs font-medium text-muted-foreground mb-2">
            Nutrition per serving ({Math.round(item.grams)}g)
          </p>
          <div className="grid grid-cols-4 gap-2">
            {[
              { label: "Calories", field: "calories" as const, unit: "kcal", color: "text-orange-600" },
              { label: "Protein", field: "protein" as const, unit: "g", color: "text-blue-600" },
              { label: "Carbs", field: "carbs" as const, unit: "g", color: "text-yellow-600" },
              { label: "Fat", field: "fat" as const, unit: "g", color: "text-red-500" },
            ].map(({ label, field, unit, color }) => (
              <div key={field} className="text-center">
                <p className="text-[10px] text-muted-foreground mb-1">{label}</p>
                <div className="flex items-center justify-center gap-0.5">
                  <Input
                    type="number"
                    value={Math.round(item[field] * 10) / 10}
                    onChange={(e) =>
                      handleMacroChange(field, parseFloat(e.target.value) || 0)
                    }
                    className={cn("h-7 text-xs text-center p-1", color)}
                    min="0"
                    step="0.1"
                  />
                </div>
                <p className="text-[10px] text-muted-foreground mt-0.5">{unit}</p>
              </div>
            ))}
          </div>
          {item.caloriesPer100g > 0 && (
            <p className="text-[10px] text-muted-foreground mt-2">
              Per 100g: {Math.round(item.caloriesPer100g)} kcal · P:{" "}
              {Math.round(item.proteinPer100g)}g · C: {Math.round(item.carbsPer100g)}g ·
              F: {Math.round(item.fatPer100g)}g
            </p>
          )}
        </div>
      )}
    </div>
  );
}
