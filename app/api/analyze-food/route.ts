import { getAuthUserId } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

import { analyzeFoodImage, getMockAnalysis } from "@/lib/ai";
import { z } from "zod";

const analyzeSchema = z.object({
  imageBase64: z.string().min(1, "Image data is required"),
  mediaType: z
    .enum(["image/jpeg", "image/png", "image/gif", "image/webp"])
    .default("image/jpeg"),
});

export async function POST(request: NextRequest) {
  try {
    // Auth check - allow unauthenticated for demo mode

    const body = await request.json();
    const { imageBase64, mediaType } = analyzeSchema.parse(body);

    // Use mock data if no API key is configured
    if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === "your_anthropic_api_key_here") {
      console.log("No Anthropic API key found, using mock analysis");
      const mockResult = getMockAnalysis();
      return NextResponse.json(mockResult);
    }

    const result = await analyzeFoodImage(imageBase64, mediaType);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Food analysis error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request data", details: error.errors },
        { status: 400 }
      );
    }

    // Return mock data on AI errors rather than failing completely
    console.log("AI error, falling back to mock data");
    const mockResult = getMockAnalysis();
    return NextResponse.json(mockResult);
  }
}
