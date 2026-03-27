import Anthropic from "@anthropic-ai/sdk";
import { FoodAnalysisResult, DetectedFood } from "@/types";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const FOOD_ANALYSIS_PROMPT = `You are an expert nutritionist and food recognition AI. Analyze this food image and identify all food items present.

For each food item you detect, provide:
1. The specific food name (be descriptive - e.g., "Grilled Chicken Breast" not just "chicken")
2. Estimated weight in grams (be realistic - consider typical serving sizes and what's visible)
3. Estimated calories based on the gram weight
4. Macronutrients: protein, carbohydrates, and fat in grams
5. A confidence score (0.0 to 1.0) for how confident you are about the identification and estimation
6. Per-100g nutritional values (for recalculation when users edit grams)

Be thorough - detect ALL visible food items including sauces, garnishes, sides, and drinks.
For mixed dishes (e.g., pasta with sauce), list the main components separately if visible.
Consider cooking methods as they affect calorie density (fried vs baked vs raw).

IMPORTANT: Always respond with ONLY valid JSON matching this exact structure, no other text:

{
  "detected_foods": [
    {
      "name": "string",
      "estimated_grams": number,
      "estimated_calories": number,
      "protein": number,
      "carbs": number,
      "fats": number,
      "confidence": number,
      "calories_per_100g": number,
      "protein_per_100g": number,
      "carbs_per_100g": number,
      "fats_per_100g": number
    }
  ],
  "total_calories": number,
  "total_protein": number,
  "total_carbs": number,
  "total_fats": number,
  "total_grams": number,
  "meal_description": "string",
  "analysis_notes": "string"
}`;

export async function analyzeFoodImage(
  imageBase64: string,
  mediaType: "image/jpeg" | "image/png" | "image/gif" | "image/webp" = "image/jpeg"
): Promise<FoodAnalysisResult> {
  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2000,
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

  // Extract text content from response
  const textContent = message.content.find((c) => c.type === "text");
  if (!textContent || textContent.type !== "text") {
    throw new Error("No text response from AI");
  }

  // Parse the JSON response (strip any markdown code blocks if present)
  const jsonText = textContent.text
    .replace(/```json\n?/g, "")
    .replace(/```\n?/g, "")
    .trim();

  const parsed = JSON.parse(jsonText);
  return validateAndNormalizeResult(parsed);
}

/** Validate and normalize the AI response to ensure all required fields exist */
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
        calories_per_100g: Number(food.calories_per_100g) || (calories / grams) * 100,
        protein_per_100g: Number(food.protein_per_100g) || (protein / grams) * 100,
        carbs_per_100g: Number(food.carbs_per_100g) || (carbs / grams) * 100,
        fats_per_100g: Number(food.fats_per_100g) || (fats / grams) * 100,
      };
    }
  );

  // Recalculate totals from items to ensure consistency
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

/** Mock analysis for development/testing when no API key is set */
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
        name: "Brown Rice",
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
    ],
    total_calories: 704,
    total_protein: 67.4,
    total_carbs: 83.9,
    total_fats: 10.3,
    total_grams: 530,
    meal_description: "Healthy balanced meal with grilled chicken, steamed broccoli, and brown rice",
    analysis_notes:
      "This is mock data for testing. Connect your Anthropic API key for real food analysis.",
  };
}
