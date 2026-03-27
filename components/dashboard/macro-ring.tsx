"use client";

import { cn } from "@/lib/utils";

interface MacroRingProps {
  label: string;
  current: number;
  goal: number;
  color: string;
  unit?: string;
}

export function MacroRing({
  label,
  current,
  goal,
  color,
  unit = "g",
}: MacroRingProps) {
  const percentage = Math.min(100, (current / goal) * 100);
  const circumference = 2 * Math.PI * 28; // radius = 28
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  const remaining = Math.max(0, goal - current);
  const isOver = current > goal;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-20 h-20">
        <svg className="w-20 h-20 -rotate-90" viewBox="0 0 64 64">
          {/* Background circle */}
          <circle
            cx="32"
            cy="32"
            r="28"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            className="text-muted"
          />
          {/* Progress circle */}
          <circle
            cx="32"
            cy="32"
            r="28"
            fill="none"
            stroke={color}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={cn(
              "text-xs font-bold",
              isOver ? "text-destructive" : "text-foreground"
            )}
          >
            {Math.round(current)}
          </span>
          <span className="text-[9px] text-muted-foreground">{unit}</span>
        </div>
      </div>
      <div className="text-center">
        <p className="text-xs font-medium text-foreground">{label}</p>
        <p className="text-[10px] text-muted-foreground">
          {isOver ? (
            <span className="text-destructive">
              +{Math.round(current - goal)}g over
            </span>
          ) : (
            `${Math.round(remaining)}g left`
          )}
        </p>
      </div>
    </div>
  );
}
