import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCalories(cal: number): string {
  return Math.round(cal).toLocaleString();
}

export function formatMacro(grams: number): string {
  return Math.round(grams * 10) / 10 + "g";
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function formatTime(date: Date | string): string {
  return new Date(date).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function formatDateTime(date: Date | string): string {
  return `${formatDate(date)} at ${formatTime(date)}`;
}

export function getConfidenceLabel(confidence: number): {
  label: string;
  color: string;
} {
  if (confidence >= 0.85) return { label: "High", color: "text-green-600" };
  if (confidence >= 0.65) return { label: "Medium", color: "text-yellow-600" };
  return { label: "Low", color: "text-red-500" };
}

export function getMealCategoryIcon(category: string): string {
  switch (category) {
    case "breakfast":
      return "🌅";
    case "lunch":
      return "☀️";
    case "dinner":
      return "🌙";
    case "snack":
      return "🍎";
    default:
      return "🍽️";
  }
}

export function getMealCategoryLabel(category: string): string {
  return category.charAt(0).toUpperCase() + category.slice(1);
}

/** Recalculate macros based on new gram value using per-100g values */
export function recalculateFromGrams(
  grams: number,
  per100g: {
    caloriesPer100g: number;
    proteinPer100g: number;
    carbsPer100g: number;
    fatPer100g: number;
  }
) {
  const ratio = grams / 100;
  return {
    calories: per100g.caloriesPer100g * ratio,
    protein: per100g.proteinPer100g * ratio,
    carbs: per100g.carbsPer100g * ratio,
    fat: per100g.fatPer100g * ratio,
  };
}

export function getTodayRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
  return { start, end };
}

export function getWeekRange() {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const start = new Date(now);
  start.setDate(now.getDate() - dayOfWeek);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

/** Convert file to base64 */
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Return just the base64 part without the data URL prefix
      resolve(result.split(",")[1]);
    };
    reader.onerror = reject;
  });
}

/** Get media type from file */
export function getMediaType(
  file: File
): "image/jpeg" | "image/png" | "image/gif" | "image/webp" {
  const validTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
  return validTypes.includes(file.type)
    ? (file.type as "image/jpeg" | "image/png" | "image/gif" | "image/webp")
    : "image/jpeg";
}
