"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { UserSettingsData } from "@/types";
import { toast } from "@/hooks/use-toast";
import { Save, Target, Info } from "lucide-react";

export default function SettingsPage() {
  const [settings, setSettings] = useState<UserSettingsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({
    calorieGoal: 2000,
    proteinGoal: 150,
    carbsGoal: 250,
    fatGoal: 65,
  });

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch("/api/settings");
        const data = await res.json();
        setSettings(data);
        setForm({
          calorieGoal: data.calorieGoal,
          proteinGoal: data.proteinGoal,
          carbsGoal: data.carbsGoal,
          fatGoal: data.fatGoal,
        });
      } catch (error) {
        console.error("Failed to load settings:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadSettings();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) throw new Error("Failed to save");

      const updated = await res.json();
      setSettings(updated);

      toast({
        variant: "success",
        title: "Settings saved",
        description: "Your nutrition goals have been updated.",
      });
    } catch {
      toast({
        variant: "destructive",
        title: "Failed to save settings",
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Calculate calories from macros to check consistency
  const calculatedCalories =
    form.proteinGoal * 4 + form.carbsGoal * 4 + form.fatGoal * 9;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Customize your daily nutrition goals
        </p>
      </div>

      {/* Calorie goal */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            <CardTitle className="text-base">Daily Calorie Goal</CardTitle>
          </div>
          <CardDescription>
            Set your target daily calorie intake
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="calorie-goal">Daily calories (kcal)</Label>
            <Input
              id="calorie-goal"
              type="number"
              value={form.calorieGoal}
              onChange={(e) =>
                setForm({ ...form, calorieGoal: parseInt(e.target.value) || 0 })
              }
              min="500"
              max="10000"
              className="max-w-xs"
            />
          </div>

          {/* Quick presets */}
          <div className="flex flex-wrap gap-2">
            <p className="text-xs text-muted-foreground w-full">Quick presets:</p>
            {[1200, 1500, 1800, 2000, 2200, 2500, 3000].map((cal) => (
              <button
                key={cal}
                onClick={() => setForm({ ...form, calorieGoal: cal })}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  form.calorieGoal === cal
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted hover:bg-muted/80 text-muted-foreground"
                }`}
              >
                {cal.toLocaleString()}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Macro goals */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Macro Goals</CardTitle>
          <CardDescription>
            Set your daily targets for protein, carbohydrates, and fat
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="protein" className="text-blue-600 dark:text-blue-400">
                Protein (g)
              </Label>
              <Input
                id="protein"
                type="number"
                value={form.proteinGoal}
                onChange={(e) =>
                  setForm({ ...form, proteinGoal: parseInt(e.target.value) || 0 })
                }
                min="0"
                max="500"
                className="border-blue-200 dark:border-blue-800 focus:border-blue-400"
              />
              <p className="text-xs text-muted-foreground">
                {form.proteinGoal * 4} kcal
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="carbs" className="text-yellow-600 dark:text-yellow-400">
                Carbs (g)
              </Label>
              <Input
                id="carbs"
                type="number"
                value={form.carbsGoal}
                onChange={(e) =>
                  setForm({ ...form, carbsGoal: parseInt(e.target.value) || 0 })
                }
                min="0"
                max="1000"
                className="border-yellow-200 dark:border-yellow-800 focus:border-yellow-400"
              />
              <p className="text-xs text-muted-foreground">
                {form.carbsGoal * 4} kcal
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="fat" className="text-red-500 dark:text-red-400">
                Fat (g)
              </Label>
              <Input
                id="fat"
                type="number"
                value={form.fatGoal}
                onChange={(e) =>
                  setForm({ ...form, fatGoal: parseInt(e.target.value) || 0 })
                }
                min="0"
                max="300"
                className="border-red-200 dark:border-red-800 focus:border-red-400"
              />
              <p className="text-xs text-muted-foreground">
                {form.fatGoal * 9} kcal
              </p>
            </div>
          </div>

          {/* Calorie consistency check */}
          <div
            className={`flex items-start gap-2 p-3 rounded-xl text-sm ${
              Math.abs(calculatedCalories - form.calorieGoal) < 100
                ? "bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400"
                : "bg-yellow-50 dark:bg-yellow-950/30 text-yellow-700 dark:text-yellow-400"
            }`}
          >
            <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <p>
              Macros add up to {calculatedCalories.toLocaleString()} kcal
              {Math.abs(calculatedCalories - form.calorieGoal) < 100
                ? " — matches your calorie goal ✓"
                : ` — ${
                    calculatedCalories > form.calorieGoal
                      ? `${(calculatedCalories - form.calorieGoal).toLocaleString()} kcal over`
                      : `${(form.calorieGoal - calculatedCalories).toLocaleString()} kcal under`
                  } your calorie goal`}
            </p>
          </div>

          {/* Macro distribution */}
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground font-medium">
              Macro distribution
            </p>
            <div className="h-3 rounded-full overflow-hidden flex gap-0.5">
              <div
                className="bg-blue-500 h-full rounded-l-full transition-all"
                style={{
                  width: `${(form.proteinGoal * 4 / calculatedCalories) * 100}%`,
                }}
              />
              <div
                className="bg-yellow-500 h-full transition-all"
                style={{
                  width: `${(form.carbsGoal * 4 / calculatedCalories) * 100}%`,
                }}
              />
              <div
                className="bg-red-500 h-full rounded-r-full transition-all"
                style={{
                  width: `${(form.fatGoal * 9 / calculatedCalories) * 100}%`,
                }}
              />
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" />
                Protein {Math.round((form.proteinGoal * 4 / calculatedCalories) * 100)}%
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-yellow-500 inline-block" />
                Carbs {Math.round((form.carbsGoal * 4 / calculatedCalories) * 100)}%
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
                Fat {Math.round((form.fatGoal * 9 / calculatedCalories) * 100)}%
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* About */}
      <Card className="bg-muted/30">
        <CardContent className="p-4">
          <p className="text-xs text-muted-foreground leading-relaxed">
            <strong>About NutriSnap:</strong> NutriSnap uses AI to analyze
            food photos and estimate nutritional content. Results are
            approximate and should not replace professional dietary advice.
            Always consult a healthcare provider or registered dietitian for
            medical nutrition guidance.
          </p>
        </CardContent>
      </Card>

      {/* Save button */}
      <Button
        className="gap-2"
        size="lg"
        onClick={handleSave}
        disabled={isSaving}
      >
        {isSaving ? (
          <>
            <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
            Saving...
          </>
        ) : (
          <>
            <Save className="w-4 h-4" />
            Save Settings
          </>
        )}
      </Button>
    </div>
  );
}
