"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  calculateNutritionPlan,
  ACTIVITY_LABELS,
  ACTIVITY_DESCRIPTIONS,
  GOAL_INFO,
  getBMI,
  type ActivityLevel,
  type FitnessGoal,
  type Gender,
} from "@/lib/nutrition-calc";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { ArrowLeft, ArrowRight, Check, Leaf } from "lucide-react";

interface OnboardingData {
  name: string;
  gender: Gender;
  age: number;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goal: FitnessGoal;
}

const TOTAL_STEPS = 5;

export function OnboardingWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isSaving, setIsSaving] = useState(false);

  const [data, setData] = useState<OnboardingData>({
    name: "",
    gender: "male",
    age: 25,
    heightCm: 175,
    weightKg: 75,
    activityLevel: "moderately_active",
    goal: "maintain",
  });

  // Derived calculations shown on last step
  const plan = calculateNutritionPlan(data);
  const bmi = getBMI(data.weightKg, data.heightCm);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, onboardingDone: true }),
      });

      if (!res.ok) throw new Error("Failed to save profile");

      toast({ variant: "success", title: "Profile set up!", description: "Your personal plan is ready." });
      router.push("/plan");
    } catch {
      toast({ variant: "destructive", title: "Failed to save profile" });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white dark:from-green-950/20 dark:to-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-9 h-9 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-sm">
            <Leaf className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-xl gradient-text">NutriSnap</span>
        </div>

        {/* Progress dots */}
        <div className="flex items-center justify-center gap-2 mb-6">
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "rounded-full transition-all duration-300",
                i + 1 === step
                  ? "w-6 h-2 bg-primary"
                  : i + 1 < step
                  ? "w-2 h-2 bg-primary"
                  : "w-2 h-2 bg-muted"
              )}
            />
          ))}
        </div>

        <Card className="shadow-lg">
          <CardContent className="p-6 space-y-6">
            {/* Step 1: Name + Gender */}
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-2xl font-bold">Let&apos;s get started</h2>
                  <p className="text-muted-foreground mt-1">Tell us a bit about you to personalize your plan</p>
                </div>

                <div className="space-y-2">
                  <Label>Your name (optional)</Label>
                  <Input
                    placeholder="e.g. Alex"
                    value={data.name}
                    onChange={(e) => setData({ ...data, name: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Biological sex</Label>
                  <div className="grid grid-cols-2 gap-3">
                    {(["male", "female"] as Gender[]).map((g) => (
                      <button
                        key={g}
                        onClick={() => setData({ ...data, gender: g })}
                        className={cn(
                          "p-4 rounded-xl border-2 text-sm font-medium transition-all",
                          data.gender === g
                            ? "border-primary bg-primary/5 text-primary"
                            : "border-border hover:border-primary/40"
                        )}
                      >
                        {g === "male" ? "👨 Male" : "👩 Female"}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">Used for BMR calculations (Mifflin-St Jeor)</p>
                </div>
              </div>
            )}

            {/* Step 2: Age + Body stats */}
            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-2xl font-bold">Your body stats</h2>
                  <p className="text-muted-foreground mt-1">Used to calculate your Basal Metabolic Rate</p>
                </div>

                <div className="space-y-2">
                  <Label>Age</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      value={data.age}
                      onChange={(e) => setData({ ...data, age: parseInt(e.target.value) || 18 })}
                      min={13} max={100}
                      className="max-w-xs"
                    />
                    <span className="text-muted-foreground text-sm">years</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Height</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        value={Math.round(data.heightCm)}
                        onChange={(e) => setData({ ...data, heightCm: parseFloat(e.target.value) || 170 })}
                        min={100} max={250}
                      />
                      <span className="text-muted-foreground text-sm flex-shrink-0">cm</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {Math.floor(data.heightCm / 30.48)}′{Math.round((data.heightCm % 30.48) / 2.54)}″
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label>Weight</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        value={data.weightKg}
                        onChange={(e) => setData({ ...data, weightKg: parseFloat(e.target.value) || 70 })}
                        min={30} max={300}
                        step={0.1}
                      />
                      <span className="text-muted-foreground text-sm flex-shrink-0">kg</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {Math.round(data.weightKg * 2.20462)} lbs
                    </p>
                  </div>
                </div>

                {/* Live BMI preview */}
                <div className="p-3 bg-muted/50 rounded-xl">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">BMI</span>
                    <span className={cn("font-semibold text-sm", bmi.color)}>
                      {bmi.bmi} — {bmi.category}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Activity level */}
            {step === 3 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-2xl font-bold">Activity level</h2>
                  <p className="text-muted-foreground mt-1">How active are you on an average week?</p>
                </div>

                <div className="space-y-2">
                  {(Object.keys(ACTIVITY_LABELS) as ActivityLevel[]).map((level) => (
                    <button
                      key={level}
                      onClick={() => setData({ ...data, activityLevel: level })}
                      className={cn(
                        "w-full p-4 rounded-xl border-2 text-left transition-all",
                        data.activityLevel === level
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/40"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className={cn("font-medium text-sm", data.activityLevel === level && "text-primary")}>
                            {ACTIVITY_LABELS[level]}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {ACTIVITY_DESCRIPTIONS[level]}
                          </p>
                        </div>
                        {data.activityLevel === level && (
                          <Check className="w-4 h-4 text-primary flex-shrink-0" />
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 4: Goal */}
            {step === 4 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-2xl font-bold">Your goal</h2>
                  <p className="text-muted-foreground mt-1">What do you want to achieve?</p>
                </div>

                <div className="space-y-2">
                  {(Object.keys(GOAL_INFO) as FitnessGoal[]).map((goal) => {
                    const info = GOAL_INFO[goal];
                    return (
                      <button
                        key={goal}
                        onClick={() => setData({ ...data, goal })}
                        className={cn(
                          "w-full p-4 rounded-xl border-2 text-left transition-all",
                          data.goal === goal
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/40"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{info.emoji}</span>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <p className={cn("font-medium text-sm", data.goal === goal && "text-primary")}>
                                {info.label}
                              </p>
                              <span className="text-xs text-muted-foreground">{info.weeklyChange}</span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5">{info.description}</p>
                          </div>
                          {data.goal === goal && (
                            <Check className="w-4 h-4 text-primary flex-shrink-0" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 5: Summary */}
            {step === 5 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-2xl font-bold">Your personal plan</h2>
                  <p className="text-muted-foreground mt-1">
                    Here&apos;s what we calculated for you{data.name ? `, ${data.name}` : ""}
                  </p>
                </div>

                {/* TDEE breakdown */}
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-4 bg-muted/50 rounded-xl text-center">
                      <p className="text-2xl font-bold">{plan.bmr.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground mt-1">BMR (kcal/day)</p>
                    </div>
                    <div className="p-4 bg-muted/50 rounded-xl text-center">
                      <p className="text-2xl font-bold">{plan.tdee.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground mt-1">TDEE (kcal/day)</p>
                    </div>
                  </div>

                  {/* Target calories */}
                  <div className="p-4 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl text-white text-center">
                    <p className="text-3xl font-bold">{Math.round(plan.targetCalories).toLocaleString()}</p>
                    <p className="text-green-100 text-sm mt-1">
                      Daily calorie target · {GOAL_INFO[data.goal].label}
                    </p>
                    {plan.calorieAdjustment !== 0 && (
                      <p className="text-green-200 text-xs mt-0.5">
                        {plan.calorieAdjustment > 0 ? "+" : ""}{plan.calorieAdjustment} kcal from TDEE
                      </p>
                    )}
                  </div>

                  {/* Macros */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="p-3 border rounded-xl text-center">
                      <p className="text-xl font-bold text-blue-600">{plan.proteinGrams}g</p>
                      <p className="text-xs text-muted-foreground">Protein</p>
                      <p className="text-[10px] text-muted-foreground">{plan.proteinPercent}%</p>
                    </div>
                    <div className="p-3 border rounded-xl text-center">
                      <p className="text-xl font-bold text-yellow-600">{plan.carbsGrams}g</p>
                      <p className="text-xs text-muted-foreground">Carbs</p>
                      <p className="text-[10px] text-muted-foreground">{plan.carbsPercent}%</p>
                    </div>
                    <div className="p-3 border rounded-xl text-center">
                      <p className="text-xl font-bold text-red-500">{plan.fatGrams}g</p>
                      <p className="text-xs text-muted-foreground">Fat</p>
                      <p className="text-[10px] text-muted-foreground">{plan.fatPercent}%</p>
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground text-center">
                    You can adjust these targets anytime in Settings
                  </p>
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between pt-2">
              {step > 1 ? (
                <Button variant="ghost" size="sm" onClick={() => setStep(step - 1)} className="gap-1">
                  <ArrowLeft className="w-4 h-4" /> Back
                </Button>
              ) : (
                <div />
              )}

              {step < TOTAL_STEPS ? (
                <Button onClick={() => setStep(step + 1)} className="gap-1">
                  Continue <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button
                  variant="gradient"
                  onClick={handleSave}
                  disabled={isSaving}
                  className="gap-1"
                >
                  {isSaving ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  Start Tracking
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-4">
          You can update your profile anytime in Settings
        </p>
      </div>
    </div>
  );
}
