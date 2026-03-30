"use client";

import { useEffect, useState } from "react";
import { PlanOverview } from "@/components/plan/plan-overview";
import { UserProfileData } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { GOAL_INFO, type FitnessGoal } from "@/lib/nutrition-calc";
import { Settings, ClipboardList, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function PlanPage() {
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((data) => setProfile(data))
      .catch(() => setProfile(null))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-52 w-full rounded-2xl" />
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  // No profile — prompt to set up
  if (!profile) {
    return (
      <div className="max-w-lg mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">My Plan</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Your personalized nutrition plan</p>
        </div>
        <Card>
          <CardContent className="p-8 flex flex-col items-center text-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 flex items-center justify-center">
              <ClipboardList className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Set up your personal plan</h2>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                Tell us your age, height, weight, and goals. We&apos;ll calculate your exact
                calorie target and macros using the Mifflin-St Jeor formula.
              </p>
            </div>
            <Button variant="gradient" size="lg" asChild>
              <Link href="/onboarding">
                Get My Personal Plan <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Goal previews */}
        <div>
          <p className="text-sm font-medium text-muted-foreground mb-3">Available plans</p>
          <div className="grid grid-cols-1 gap-2">
            {(Object.keys(GOAL_INFO) as FitnessGoal[]).map((goal) => {
              const info = GOAL_INFO[goal];
              return (
                <div
                  key={goal}
                  className="flex items-center gap-3 p-3 rounded-xl border bg-card"
                >
                  <span className="text-2xl">{info.emoji}</span>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{info.label}</p>
                    <p className="text-xs text-muted-foreground">{info.weeklyChange}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {profile.name ? `${profile.name}'s Plan` : "My Plan"}
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {GOAL_INFO[profile.goal as FitnessGoal]?.label} · Updated {new Date(profile.updatedAt).toLocaleDateString()}
          </p>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/settings?tab=profile">
            <Settings className="w-4 h-4" />
            Edit
          </Link>
        </Button>
      </div>

      <PlanOverview profile={profile} />
    </div>
  );
}
