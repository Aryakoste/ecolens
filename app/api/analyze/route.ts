import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@auth0/nextjs-auth0";
import { analyzeCarbon } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  const session = await getSession();

  if (!session?.user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { text, imageBase64, imageMimeType } = body as {
      text?: string;
      imageBase64?: string;
      imageMimeType?: string;
    };

    if (!text && !imageBase64) {
      return NextResponse.json(
        { error: "Provide text or image to analyze" },
        { status: 400 }
      );
    }

    const analysis = await analyzeCarbon(text, imageBase64, imageMimeType);

    return NextResponse.json({
      success: true,
      analysis,
      analyzedBy: session.user.sub,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Analysis failed";
    console.error("[analyze]", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
