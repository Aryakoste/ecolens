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
    const { textA, textB, imageABase64, imageBBase64, imageAMime, imageBMime } = body as {
      textA?: string;
      textB?: string;
      imageABase64?: string;
      imageBBase64?: string;
      imageAMime?: string;
      imageBMime?: string;
    };

    if (!textA && !imageABase64) {
      return NextResponse.json({ error: "Item A is required" }, { status: 400 });
    }
    if (!textB && !imageBBase64) {
      return NextResponse.json({ error: "Item B is required" }, { status: 400 });
    }

    const [a, b] = await Promise.all([
      analyzeCarbon(textA, imageABase64, imageAMime),
      analyzeCarbon(textB, imageBBase64, imageBMime),
    ]);

    const winner = a.carbonKg <= b.carbonKg ? "A" : "B";
    const savings = Math.abs(a.carbonKg - b.carbonKg);

    return NextResponse.json({ success: true, a, b, winner, savings });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Comparison failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
