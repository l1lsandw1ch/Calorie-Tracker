"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImageUploader, ImagePreview } from "@/components/food/image-uploader";
import { AnalysisResults } from "@/components/food/analysis-results";
import { Button } from "@/components/ui/button";
import { EditableMealItem, FoodAnalysisResult, MealCategory } from "@/types";
import { fileToBase64, getMediaType } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { ArrowLeft, Sparkles } from "lucide-react";
import Link from "next/link";

type ScanStep = "upload" | "analyzing" | "review";

export default function ScanPage() {
  const router = useRouter();
  const [step, setStep] = useState<ScanStep>("upload");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<FoodAnalysisResult | null>(null);
  const [editableItems, setEditableItems] = useState<EditableMealItem[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const handleImageSelected = async (file: File, preview: string) => {
    setImageFile(file);
    setImagePreview(preview);
    // Pre-convert to base64 for later use
    const base64 = await fileToBase64(file);
    setImageBase64(base64);
  };

  const handleAnalyze = async () => {
    if (!imageFile || !imageBase64) return;

    setStep("analyzing");

    try {
      const response = await fetch("/api/analyze-food", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64,
          mediaType: getMediaType(imageFile),
        }),
      });

      if (!response.ok) {
        throw new Error("Analysis failed");
      }

      const result: FoodAnalysisResult = await response.json();
      setAnalysisResult(result);

      // Convert AI results to editable items
      const items: EditableMealItem[] = result.detected_foods.map((food) => ({
        name: food.name,
        grams: food.estimated_grams,
        calories: food.estimated_calories,
        protein: food.protein,
        carbs: food.carbs,
        fat: food.fats,
        confidence: food.confidence,
        caloriesPer100g: food.calories_per_100g,
        proteinPer100g: food.protein_per_100g,
        carbsPer100g: food.carbs_per_100g,
        fatPer100g: food.fats_per_100g,
      }));

      setEditableItems(items);
      setStep("review");
    } catch (error) {
      console.error("Analysis error:", error);
      toast({
        variant: "destructive",
        title: "Analysis failed",
        description: "Could not analyze the image. Please try again.",
      });
      setStep("upload");
    }
  };

  const handleReset = () => {
    setStep("upload");
    setImageFile(null);
    setImagePreview(null);
    setImageBase64(null);
    setAnalysisResult(null);
    setEditableItems([]);
  };

  const handleSave = async (category: MealCategory, name: string) => {
    if (!editableItems.length) return;

    setIsSaving(true);
    try {
      const response = await fetch("/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageData: imageBase64,
          category,
          name: name || undefined,
          items: editableItems.map((item) => ({
            name: item.name,
            grams: item.grams,
            calories: item.calories,
            protein: item.protein,
            carbs: item.carbs,
            fat: item.fat,
            confidence: item.confidence,
            caloriesPer100g: item.caloriesPer100g,
            proteinPer100g: item.proteinPer100g,
            carbsPer100g: item.carbsPer100g,
            fatPer100g: item.fatPer100g,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save meal");
      }

      toast({
        variant: "success",
        title: "Meal saved!",
        description: "Your meal has been logged successfully.",
      });

      router.push("/dashboard");
    } catch (error) {
      console.error("Save error:", error);
      toast({
        variant: "destructive",
        title: "Failed to save",
        description: "Could not save your meal. Please try again.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon-sm" asChild>
          <Link href="/dashboard">
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">
            {step === "upload" && "Log a Meal"}
            {step === "analyzing" && "Analyzing..."}
            {step === "review" && "Review Results"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {step === "upload" && "Take or upload a photo of your food"}
            {step === "analyzing" && "AI is identifying your food items"}
            {step === "review" && "Edit and save your meal"}
          </p>
        </div>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2">
        {["upload", "analyzing", "review"].map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full transition-colors ${
                step === s
                  ? "bg-primary w-6"
                  : i < ["upload", "analyzing", "review"].indexOf(step)
                  ? "bg-primary"
                  : "bg-muted"
              }`}
            />
          </div>
        ))}
      </div>

      {/* Step: Upload */}
      {step === "upload" && (
        <div className="space-y-4">
          {imagePreview ? (
            <>
              <ImagePreview
                src={imagePreview}
                onRemove={handleReset}
                disabled={false}
              />
              <Button
                className="w-full gap-2"
                size="lg"
                variant="gradient"
                onClick={handleAnalyze}
              >
                <Sparkles className="w-4 h-4" />
                Analyze with AI
              </Button>
            </>
          ) : (
            <ImageUploader onImageSelected={handleImageSelected} />
          )}
        </div>
      )}

      {/* Step: Analyzing */}
      {step === "analyzing" && (
        <div className="space-y-4">
          {imagePreview && (
            <ImagePreview src={imagePreview} onRemove={() => {}} disabled={true} />
          )}
          <div className="flex flex-col items-center gap-3 py-8">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
            <div className="text-center">
              <p className="font-semibold">Analyzing your meal...</p>
              <p className="text-sm text-muted-foreground mt-1">
                AI is identifying food items and calculating nutrition
              </p>
            </div>
            <div className="flex gap-1 mt-2">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="w-2 h-2 rounded-full bg-primary/50 animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Step: Review */}
      {step === "review" && analysisResult && (
        <div className="space-y-4">
          {/* Food photo thumbnail */}
          {imagePreview && (
            <div className="relative rounded-2xl overflow-hidden h-48">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imagePreview}
                alt="Your meal"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              {analysisResult.meal_description && (
                <p className="absolute bottom-3 left-3 right-3 text-white text-sm font-medium">
                  {analysisResult.meal_description}
                </p>
              )}
              <button
                onClick={handleReset}
                className="absolute top-3 right-3 px-3 py-1 bg-black/60 hover:bg-black/80 rounded-full text-white text-xs transition-colors backdrop-blur-sm"
              >
                Retake
              </button>
            </div>
          )}

          <AnalysisResults
            items={editableItems}
            analysisNotes={analysisResult.analysis_notes}
            onItemsChange={setEditableItems}
            onSave={handleSave}
            isSaving={isSaving}
          />
        </div>
      )}
    </div>
  );
}
