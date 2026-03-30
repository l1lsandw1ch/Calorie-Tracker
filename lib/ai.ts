import Anthropic from "@anthropic-ai/sdk";
import { FoodAnalysisResult, DetectedFood } from "@/types";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Enhanced prompt focused on accuracy, detail shots, and mixed meals
const FOOD_ANALYSIS_PROMPT = `You are an expert nutritionist and food recognition specialist with deep knowledge of portion sizes, cooking methods, and caloric density.

Analyze this food image in detail. Your task:

1. **Identify ALL food items** — include main dishes, sides, sauces, garnishes, drinks, condiments, and any visible packaged foods
2. **Estimate weight accurately** — use visual cues like plate size, utensils, hand references, and food density
   - A standard dinner plate ≈ 25-27 cm diameter
   - A typical palm-sized portion of protein ≈ 85-100g
   - Consider cooking method: grilled chicken is denser than baked, fried foods absorb oil
3. **Account for cooking method** — raw vs cooked matters significantly (e.g., 100g raw rice ≈ 240g cooked)
4. **Handle complex dishes** — for mixed dishes (stir fry, pasta, salads), break down by main components
5. **Estimate macros precisely** — use standard nutritional databases as your reference

For portion size estimation tips:
- Look at the plate/bowl/container size as a reference
- Consider typical restaurant vs home serving sizes
- Factor in what is hidden beneath (e.g., pasta under sauce)
- Account for sauces, dressings, oils used in cooking

Respond ONLY with this exact JSON structure (no markdown, no text before or after):

{
  "detected_foods": [
    {
      "name": "specific descriptive name (e.g., 'Grilled Chicken Breast' not just 'chicken')",
      "estimated_grams": <number, realistic portion in grams>,
      "estimated_calories": <number>,
      "protein": <grams>,
      "carbs": <grams>,
      "fats": <grams>,
      "confidence": <0.0 to 1.0>,
      "calories_per_100g": <number>,
      "protein_per_100g": <number>,
      "carbs_per_100g": <number>,
      "fats_per_100g": <number>,
      "cooking_method": "grilled/fried/baked/raw/steamed/boiled/etc",
      "notes": "any relevant observation about this item"
    }
  ],
  "total_calories": <sum of all items>,
  "total_protein": <sum>,
  "total_carbs": <sum>,
  "total_fats": <sum>,
  "total_grams": <sum>,
  "meal_description": "brief description of the complete meal",
  "analysis_notes": "any important observations about accuracy, portion estimation challenges, or recommendations"
}

Be honest about confidence levels:
- 0.9+ = very clear, distinct food with obvious portion
- 0.7-0.9 = identifiable but some uncertainty about portion
- 0.5-0.7 = partially visible, blurry, or mixed/unclear
- Below 0.5 = significant uncertainty — flag these for user review`;

export async function analyzeFoodImage(
  imageBase64: string,
  mediaType: "image/jpeg" | "image/png" | "image/gif" | "image/webp" = "image/jpeg"
): Promise<FoodAnalysisResult> {
  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 3000,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: {
              type: "base64",
              media_type: mediaType,
              data: imageBase64,
            },
          },
          {
            type: "text",
            text: FOOD_ANALYSIS_PROMPT,
          },
        ],
      },
    ],
  });

  const textContent = message.content.find((c) => c.type === "text");
  if (!textContent || textContent.type !== "text") {
    throw new Error("No text response from AI");
  }

  // Strip markdown code blocks if Claude wraps the JSON
  const jsonText = textContent.text
    .replace(/```json\s*/g, "")
    .replace(/```\s*/g, "")
    .trim();

  const parsed = JSON.parse(jsonText);
  return validateAndNormalizeResult(parsed);
}

function validateAndNormalizeResult(raw: unknown): FoodAnalysisResult {
  if (!raw || typeof raw !== "object") {
    throw new Error("Invalid response format from AI");
  }

  const data = raw as Record<string, unknown>;

  if (!Array.isArray(data.detected_foods)) {
    throw new Error("Missing detected_foods array in AI response");
  }

  const detected_foods: DetectedFood[] = data.detected_foods.map(
    (item: unknown, index: number) => {
      if (!item || typeof item !== "object") {
        throw new Error(`Invalid food item at index ${index}`);
      }

      const food = item as Record<string, unknown>;
      const grams = Number(food.estimated_grams) || 100;
      const calories = Number(food.estimated_calories) || 0;
      const protein = Number(food.protein) || 0;
      const carbs = Number(food.carbs) || 0;
      const fats = Number(food.fats) || 0;

      return {
        name: String(food.name || "Unknown Food"),
        estimated_grams: grams,
        estimated_calories: calories,
        protein,
        carbs,
        fats,
        confidence: Math.min(1, Math.max(0, Number(food.confidence) || 0.7)),
        calories_per_100g:
          Number(food.calories_per_100g) || (grams > 0 ? (calories / grams) * 100 : 0),
        protein_per_100g:
          Number(food.protein_per_100g) || (grams > 0 ? (protein / grams) * 100 : 0),
        carbs_per_100g:
          Number(food.carbs_per_100g) || (grams > 0 ? (carbs / grams) * 100 : 0),
        fats_per_100g:
          Number(food.fats_per_100g) || (grams > 0 ? (fats / grams) * 100 : 0),
      };
    }
  );

  // Recalculate totals from items for accuracy
  const totalCalories = detected_foods.reduce((sum, f) => sum + f.estimated_calories, 0);
  const totalProtein = detected_foods.reduce((sum, f) => sum + f.protein, 0);
  const totalCarbs = detected_foods.reduce((sum, f) => sum + f.carbs, 0);
  const totalFats = detected_foods.reduce((sum, f) => sum + f.fats, 0);
  const totalGrams = detected_foods.reduce((sum, f) => sum + f.estimated_grams, 0);

  return {
    detected_foods,
    total_calories: Number(data.total_calories) || totalCalories,
    total_protein: Number(data.total_protein) || totalProtein,
    total_carbs: Number(data.total_carbs) || totalCarbs,
    total_fats: Number(data.total_fats) || totalFats,
    total_grams: Number(data.total_grams) || totalGrams,
    meal_description: String(data.meal_description || ""),
    analysis_notes: String(data.analysis_notes || ""),
  };
}

/** Mock analysis for demo mode (no API key) */
export function getMockAnalysis(): FoodAnalysisResult {
  return {
    detected_foods: [
      {
        name: "Grilled Chicken Breast",
        estimated_grams: 180,
        estimated_calories: 297,
        protein: 55.8,
        carbs: 0,
        fats: 6.5,
        confidence: 0.93,
        calories_per_100g: 165,
        protein_per_100g: 31,
        carbs_per_100g: 0,
        fats_per_100g: 3.6,
      },
      {
        name: "Steamed Broccoli",
        estimated_grams: 150,
        estimated_calories: 51,
        protein: 4.2,
        carbs: 9.9,
        fats: 0.6,
        confidence: 0.88,
        calories_per_100g: 34,
        protein_per_100g: 2.8,
        carbs_per_100g: 6.6,
        fats_per_100g: 0.4,
      },
      {
        name: "Brown Rice (cooked)",
        estimated_grams: 200,
        estimated_calories: 356,
        protein: 7.4,
        carbs: 74,
        fats: 3.2,
        confidence: 0.85,
        calories_per_100g: 178,
        protein_per_100g: 3.7,
        carbs_per_100g: 37,
        fats_per_100g: 1.6,
      },
      {
        name: "Olive Oil (drizzle)",
        estimated_grams: 10,
        estimated_calories: 88,
        protein: 0,
        carbs: 0,
        fats: 10,
        confidence: 0.72,
        calories_per_100g: 884,
        protein_per_100g: 0,
        carbs_per_100g: 0,
        fats_per_100g: 100,
      },
    ],
    total_calories: 792,
    total_protein: 67.4,
    total_carbs: 83.9,
    total_fats: 20.3,
    total_grams: 540,
    meal_description: "Balanced fitness meal — grilled chicken with steamed broccoli, brown rice, and olive oil",
    analysis_notes:
      "Demo mode: This is sample data. Add your Anthropic API key to .env.local for real AI food analysis. The AI will identify all food items in your photo with detailed calorie and macro estimates.",
  };
}
