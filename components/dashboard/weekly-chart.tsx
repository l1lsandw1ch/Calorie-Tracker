"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WeeklyChartData } from "@/types";

interface WeeklyChartProps {
  data: WeeklyChartData[];
  calorieGoal: number;
}

// Custom tooltip for the chart
function CustomTooltip({ active, payload, label }: {
  active?: boolean;
  payload?: Array<{ value: number; name: string }>;
  label?: string;
}) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-background border rounded-xl p-3 shadow-lg text-sm">
        <p className="font-semibold mb-1">{label}</p>
        {payload.map((entry) => (
          <p key={entry.name} className="text-muted-foreground">
            {entry.name}:{" "}
            <span className="text-foreground font-medium">{entry.value} kcal</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
}

export function WeeklyChart({ data, calorieGoal }: WeeklyChartProps) {
  const today = new Date().toLocaleDateString("en-US", { weekday: "short" });

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Weekly Calories</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
            <XAxis
              dataKey="day"
              tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${v}`}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "hsl(var(--muted))", radius: 6 }} />
            <ReferenceLine
              y={calorieGoal}
              stroke="hsl(var(--destructive))"
              strokeDasharray="4 4"
              strokeWidth={1.5}
              label={{ value: "Goal", position: "right", fontSize: 10, fill: "hsl(var(--destructive))" }}
            />
            <Bar
              dataKey="calories"
              name="Calories"
              fill="hsl(var(--primary))"
              radius={[6, 6, 0, 0]}
              maxBarSize={40}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
