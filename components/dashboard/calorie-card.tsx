"use client";

import { Progress } from "@/components/ui/progress";
import { formatCalories } from "@/lib/utils";
import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";

interface CalorieCardProps {
  consumed: number;
  goal: number;
  burned?: number;
}

export function CalorieCard({ consumed, goal, burned = 0 }: CalorieCardProps) {
  const net = consumed - burned;
  const remaining = Math.max(0, goal - net);
  const percentage = Math.min(100, (net / goal) * 100);
  const isOver = net > goal;

  return (
    <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-green-100 text-sm font-medium">Daily Calories</p>
          <div className="flex items-end gap-1 mt-1">
            <span className="text-4xl font-bold">{formatCalories(net)}</span>
            <span className="text-green-200 text-lg mb-1">
              / {formatCalories(goal)}
            </span>
          </div>
        </div>
        <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
          <Flame className="w-7 h-7 text-white" />
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-4">
        <Progress
          value={percentage}
          className="h-2.5 bg-white/20"
          indicatorClassName={cn(
            "transition-all duration-700",
            isOver ? "bg-red-300" : "bg-white"
          )}
        />
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
          <p className="text-green-100 text-xs">Consumed</p>
          <p className="text-white font-semibold text-sm">{formatCalories(consumed)}</p>
        </div>
        <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
          <p className="text-green-100 text-xs">Remaining</p>
          <p
            className={cn(
              "font-semibold text-sm",
              isOver ? "text-red-200" : "text-white"
            )}
          >
            {isOver ? `-${formatCalories(net - goal)}` : formatCalories(remaining)}
          </p>
        </div>
        <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
          <p className="text-green-100 text-xs">Goal</p>
          <p className="text-white font-semibold text-sm">{formatCalories(goal)}</p>
        </div>
      </div>
    </div>
  );
}
