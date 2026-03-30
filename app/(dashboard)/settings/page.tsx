"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { UserSettingsData, UserProfileData } from "@/types";
import { toast } from "@/hooks/use-toast";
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
import { Save, Target, User, Info, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const [settings, setSettings] = useState<UserSettingsData | null>(null);
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [settingsForm, setSettingsForm] = useState({
    calorieGoal: 2000,
    proteinGoal: 150,
    carbsGoal: 250,
    fatGoal: 65,
  });

  const [profileForm, setProfileForm] = useState({
    name: "",
    gender: "male" as Gender,
    age: 25,
    heightCm: 175,
    weightKg: 75,
    activityLevel: "moderately_active" as ActivityLevel,
    goal: "maintain" as FitnessGoal,
  });

  useEffect(() => {
    async function load() {
      try {
        const [settingsRes, profileRes] = await Promise.all([
          fetch("/api/settings"),
          fetch("/api/profile"),
        ]);
        const [s, p] = await Promise.all([settingsRes.json(), profileRes.json()]);

        setSettings(s);
        setSettingsForm({
          calorieGoal: s.calorieGoal,
          proteinGoal: s.proteinGoal,
          carbsGoal: s.carbsGoal,
          fatGoal: s.fatGoal,
        });

        if (p && !p.error) {
          setProfile(p);
          setProfileForm({
            name: p.name || "",
            gender: p.gender,
            age: p.age,
            heightCm: p.heightCm,
            weightKg: p.weightKg,
            activityLevel: p.activityLevel,
            goal: p.goal,
          });
        }
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  // Live TDEE calculation from profile form
  const livePlan = calculateNutritionPlan({
    ...profileForm,
    bodyFatPercent: undefined,
  });
  const bmi = getBMI(profileForm.weightKg, profileForm.heightCm);

  const handleApplyCalculated = useCallback(() => {
    setSettingsForm({
      calorieGoal: Math.round(livePlan.targetCalories),
      proteinGoal: livePlan.proteinGrams,
      carbsGoal: livePlan.carbsGrams,
      fatGoal: livePlan.fatGrams,
    });
    toast({ variant: "success", title: "Goals updated from your plan" });
  }, [livePlan]);

  const handleSaveSettings = async () => {
    setIsSavingSettings(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settingsForm),
      });
      if (!res.ok) throw new Error();
      const updated = await res.json();
      setSettings(updated);
      toast({ variant: "success", title: "Nutrition goals saved" });
    } catch {
      toast({ variant: "destructive", title: "Failed to save settings" });
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleSaveProfile = async () => {
    setIsSavingProfile(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...profileForm, onboardingDone: true }),
      });
      if (!res.ok) throw new Error();
      const updated = await res.json();
      setProfile(updated);

      // Also refresh settings (profile save syncs them)
      const settingsRes = await fetch("/api/settings");
      const newSettings = await settingsRes.json();
      setSettings(newSettings);
      setSettingsForm({
        calorieGoal: newSettings.calorieGoal,
        proteinGoal: newSettings.proteinGoal,
        carbsGoal: newSettings.carbsGoal,
        fatGoal: newSettings.fatGoal,
      });

      toast({
        variant: "success",
        title: "Profile saved!",
        description: "Your calorie targets have been recalculated.",
      });
    } catch {
      toast({ variant: "destructive", title: "Failed to save profile" });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const calculatedCalories =
    settingsForm.proteinGoal * 4 + settingsForm.carbsGoal * 4 + settingsForm.fatGoal * 9;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Manage your profile, goals, and preferences
        </p>
      </div>

      <Tabs defaultValue="profile">
        <TabsList className="grid grid-cols-2 w-full max-w-xs">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="goals">Goals</TabsTrigger>
        </TabsList>

        {/* ── PROFILE TAB ──────────────────────────────────── */}
        <TabsContent value="profile" className="space-y-4 mt-4">
          {/* Personal info */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-primary" />
                <CardTitle className="text-base">Personal Info</CardTitle>
              </div>
              <CardDescription>
                Used to calculate your TDEE and personalized macro targets
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Name (optional)</Label>
                <Input
                  placeholder="Your name"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="max-w-xs"
                />
              </div>

              {/* Gender */}
              <div className="space-y-2">
                <Label>Biological sex</Label>
                <div className="grid grid-cols-2 gap-3 max-w-xs">
                  {(["male", "female"] as Gender[]).map((g) => (
                    <button
                      key={g}
                      onClick={() => setProfileForm({ ...profileForm, gender: g })}
                      className={cn(
                        "p-3 rounded-xl border-2 text-sm font-medium transition-all text-center",
                        profileForm.gender === g
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-border hover:border-primary/40"
                      )}
                    >
                      {g === "male" ? "👨 Male" : "👩 Female"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Age, height, weight */}
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-2">
                  <Label>Age</Label>
                  <Input
                    type="number"
                    value={profileForm.age}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, age: parseInt(e.target.value) || 18 })
                    }
                    min={13} max={100}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Height (cm)</Label>
                  <Input
                    type="number"
                    value={Math.round(profileForm.heightCm)}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, heightCm: parseFloat(e.target.value) || 170 })
                    }
                    min={100} max={250}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Weight (kg)</Label>
                  <Input
                    type="number"
                    value={profileForm.weightKg}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, weightKg: parseFloat(e.target.value) || 70 })
                    }
                    min={30} max={300}
                    step={0.1}
                  />
                </div>
              </div>

              {/* Live BMI */}
              <div className="p-3 bg-muted/40 rounded-xl flex items-center justify-between">
                <span className="text-sm text-muted-foreground">BMI</span>
                <span className={cn("font-semibold text-sm", bmi.color)}>
                  {bmi.bmi} — {bmi.category}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Activity + Goal */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Activity & Goal</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Activity level</Label>
                <div className="space-y-2">
                  {(Object.keys(ACTIVITY_LABELS) as ActivityLevel[]).map((level) => (
                    <button
                      key={level}
                      onClick={() => setProfileForm({ ...profileForm, activityLevel: level })}
                      className={cn(
                        "w-full p-3 rounded-xl border-2 text-left transition-all",
                        profileForm.activityLevel === level
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/40"
                      )}
                    >
                      <p className={cn("font-medium text-sm", profileForm.activityLevel === level && "text-primary")}>
                        {ACTIVITY_LABELS[level]}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {ACTIVITY_DESCRIPTIONS[level]}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Fitness goal</Label>
                <div className="space-y-2">
                  {(Object.keys(GOAL_INFO) as FitnessGoal[]).map((goal) => {
                    const info = GOAL_INFO[goal];
                    return (
                      <button
                        key={goal}
                        onClick={() => setProfileForm({ ...profileForm, goal })}
                        className={cn(
                          "w-full p-3 rounded-xl border-2 text-left transition-all",
                          profileForm.goal === goal
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/40"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xl">{info.emoji}</span>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <p className={cn("font-medium text-sm", profileForm.goal === goal && "text-primary")}>
                                {info.label}
                              </p>
                              <span className="text-xs text-muted-foreground">{info.weeklyChange}</span>
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Live calculation preview */}
          <Card className="bg-muted/30">
            <CardContent className="p-4 space-y-3">
              <p className="text-sm font-medium flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-primary" />
                Calculated plan preview
              </p>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="font-bold text-lg">{livePlan.bmr}</p>
                  <p className="text-xs text-muted-foreground">BMR</p>
                </div>
                <div>
                  <p className="font-bold text-lg text-primary">{Math.round(livePlan.targetCalories)}</p>
                  <p className="text-xs text-muted-foreground">Target kcal</p>
                </div>
                <div>
                  <p className="font-bold text-lg">{livePlan.tdee}</p>
                  <p className="text-xs text-muted-foreground">TDEE</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-sm">
                <div className="text-blue-600 font-medium">{livePlan.proteinGrams}g P</div>
                <div className="text-yellow-600 font-medium">{livePlan.carbsGrams}g C</div>
                <div className="text-red-500 font-medium">{livePlan.fatGrams}g F</div>
              </div>
            </CardContent>
          </Card>

          <Button
            className="gap-2"
            size="lg"
            onClick={handleSaveProfile}
            disabled={isSavingProfile}
          >
            {isSavingProfile ? (
              <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Profile & Recalculate
          </Button>
        </TabsContent>

        {/* ── GOALS TAB ──────────────────────────────────── */}
        <TabsContent value="goals" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-primary" />
                <CardTitle className="text-base">Daily Calorie Goal</CardTitle>
              </div>
              <CardDescription>Set your target daily calorie intake</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="calorie-goal">Daily calories (kcal)</Label>
                <Input
                  id="calorie-goal"
                  type="number"
                  value={settingsForm.calorieGoal}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      calorieGoal: parseInt(e.target.value) || 0,
                    })
                  }
                  min="500"
                  max="10000"
                  className="max-w-xs"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <p className="text-xs text-muted-foreground w-full">Quick presets:</p>
                {[1200, 1500, 1800, 2000, 2200, 2500, 3000].map((cal) => (
                  <button
                    key={cal}
                    onClick={() =>
                      setSettingsForm({ ...settingsForm, calorieGoal: cal })
                    }
                    className={cn(
                      "px-3 py-1 rounded-full text-xs font-medium transition-colors",
                      settingsForm.calorieGoal === cal
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted hover:bg-muted/80 text-muted-foreground"
                    )}
                  >
                    {cal.toLocaleString()}
                  </button>
                ))}
              </div>

              {/* Apply from profile button */}
              {profile && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleApplyCalculated}
                  className="gap-2"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Apply from my profile ({Math.round(livePlan.targetCalories)} kcal)
                </Button>
              )}
            </CardContent>
          </Card>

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
                    value={settingsForm.proteinGoal}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        proteinGoal: parseInt(e.target.value) || 0,
                      })
                    }
                    min="0"
                    max="500"
                    className="border-blue-200 dark:border-blue-800"
                  />
                  <p className="text-xs text-muted-foreground">
                    {settingsForm.proteinGoal * 4} kcal
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="carbs" className="text-yellow-600 dark:text-yellow-400">
                    Carbs (g)
                  </Label>
                  <Input
                    id="carbs"
                    type="number"
                    value={settingsForm.carbsGoal}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        carbsGoal: parseInt(e.target.value) || 0,
                      })
                    }
                    min="0"
                    max="1000"
                    className="border-yellow-200 dark:border-yellow-800"
                  />
                  <p className="text-xs text-muted-foreground">
                    {settingsForm.carbsGoal * 4} kcal
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fat" className="text-red-500 dark:text-red-400">
                    Fat (g)
                  </Label>
                  <Input
                    id="fat"
                    type="number"
                    value={settingsForm.fatGoal}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        fatGoal: parseInt(e.target.value) || 0,
                      })
                    }
                    min="0"
                    max="300"
                    className="border-red-200 dark:border-red-800"
                  />
                  <p className="text-xs text-muted-foreground">
                    {settingsForm.fatGoal * 9} kcal
                  </p>
                </div>
              </div>

              {/* Consistency check */}
              <div
                className={cn(
                  "flex items-start gap-2 p-3 rounded-xl text-sm",
                  Math.abs(calculatedCalories - settingsForm.calorieGoal) < 100
                    ? "bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400"
                    : "bg-yellow-50 dark:bg-yellow-950/30 text-yellow-700 dark:text-yellow-400"
                )}
              >
                <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <p>
                  Macros = {calculatedCalories.toLocaleString()} kcal
                  {Math.abs(calculatedCalories - settingsForm.calorieGoal) < 100
                    ? " — matches your calorie goal ✓"
                    : ` — ${Math.abs(calculatedCalories - settingsForm.calorieGoal)} kcal ${calculatedCalories > settingsForm.calorieGoal ? "over" : "under"} goal`}
                </p>
              </div>

              {/* Distribution bar */}
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground font-medium">Macro distribution</p>
                <div className="h-3 rounded-full overflow-hidden flex gap-0.5">
                  <div
                    className="bg-blue-500 h-full rounded-l-full transition-all"
                    style={{ width: `${(settingsForm.proteinGoal * 4 / calculatedCalories) * 100}%` }}
                  />
                  <div
                    className="bg-yellow-500 h-full transition-all"
                    style={{ width: `${(settingsForm.carbsGoal * 4 / calculatedCalories) * 100}%` }}
                  />
                  <div
                    className="bg-red-500 h-full rounded-r-full transition-all"
                    style={{ width: `${(settingsForm.fatGoal * 9 / calculatedCalories) * 100}%` }}
                  />
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" />
                    P {Math.round((settingsForm.proteinGoal * 4 / calculatedCalories) * 100)}%
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-yellow-500 inline-block" />
                    C {Math.round((settingsForm.carbsGoal * 4 / calculatedCalories) * 100)}%
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
                    F {Math.round((settingsForm.fatGoal * 9 / calculatedCalories) * 100)}%
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Button className="gap-2" size="lg" onClick={handleSaveSettings} disabled={isSavingSettings}>
            {isSavingSettings ? (
              <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Goals
          </Button>
        </TabsContent>
      </Tabs>
    </div>
  );
}
