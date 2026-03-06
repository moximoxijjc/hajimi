import { NextResponse } from "next/server";
import { autoBeautify } from "@/lib/beautify";
import { ResumeData } from "@/types/resume";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { resumeData } = body as { resumeData: ResumeData };
    
    const result = autoBeautify(resumeData);
    
    return NextResponse.json({
      success: true,
      settings: result.settings,
      score: result.score,
    });
  } catch (error) {
    console.error("Beautify error:", error);
    return NextResponse.json(
      { error: "Failed to beautify resume" },
      { status: 500 }
    );
  }
}

export const runtime = "edge";
