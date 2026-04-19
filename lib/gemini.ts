import {
  GoogleGenerativeAI,
  HarmCategory,
  HarmBlockThreshold,
  type Part,
} from "@google/generative-ai";

export interface CarbonAnalysis {
  carbonKg: number;
  category: "food" | "transport" | "energy" | "shopping" | "waste" | "other";
  title: string;
  summary: string;
  breakdown: Array<{ label: string; kg: number; percentage: number }>;
  alternatives: Array<{ action: string; impact: string; reduction: string }>;
  equivalent: string;
  severity: "low" | "medium" | "high" | "very_high";
  rating: number;
}

const ANALYSIS_SYSTEM_PROMPT = `You are EcoLens AI, an expert environmental scientist and carbon footprint analyst with deep knowledge of lifecycle emissions data.

Analyze the provided input (text description or image) and estimate its carbon footprint accurately.

IMPORTANT: Always respond with ONLY valid JSON — no markdown, no code fences, no extra text.

Return exactly this JSON structure:
{
  "carbonKg": <number: CO2 equivalent in kg, be accurate and realistic>,
  "category": <one of: "food" | "transport" | "energy" | "shopping" | "waste" | "other">,
  "title": <string: concise 3-6 word title of what was analyzed>,
  "summary": <string: 2-3 sentence plain English explanation of the carbon impact>,
  "breakdown": [
    {"label": <string: emission source>, "kg": <number>, "percentage": <number 0-100>}
  ],
  "alternatives": [
    {
      "action": <string: specific actionable alternative>,
      "impact": <string: brief why this is better>,
      "reduction": <string: estimated % or kg reduction e.g. "Save ~0.8 kg CO2">
    }
  ],
  "equivalent": <string: relatable comparison e.g. "Driving 45 km in a petrol car" or "Charging 120 smartphones">,
  "severity": <one of: "low" | "medium" | "high" | "very_high">,
  "rating": <integer 1-10: 1=near zero impact, 10=extremely high impact>
}

Severity guide:
- low: < 1 kg CO2
- medium: 1-5 kg CO2
- high: 5-20 kg CO2
- very_high: > 20 kg CO2

Be accurate. Use real emissions factors. Provide 3 alternatives. Keep breakdown to 2-4 items.`;

const safetySettings = [
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
  {
    category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
    threshold: HarmBlockThreshold.BLOCK_NONE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
    threshold: HarmBlockThreshold.BLOCK_NONE,
  },
];

export async function analyzeCarbon(
  text?: string,
  imageBase64?: string,
  imageMimeType?: string
): Promise<CarbonAnalysis> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not configured");

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash",
    systemInstruction: ANALYSIS_SYSTEM_PROMPT,
  });

  const parts: Part[] = [];

  if (imageBase64 && imageMimeType) {
    parts.push({
      inlineData: {
        data: imageBase64,
        mimeType: imageMimeType as "image/jpeg" | "image/png" | "image/webp",
      },
    });
    parts.push({
      text: text
        ? `Analyze the carbon footprint of what's shown in this image. Additional context: ${text}`
        : "Analyze the carbon footprint of everything shown in this image. Be comprehensive.",
    });
  } else if (text) {
    parts.push({
      text: `Analyze the carbon footprint of: ${text}`,
    });
  } else {
    throw new Error("Provide text or image to analyze");
  }

  const result = await model.generateContent({
    contents: [{ role: "user", parts }],
    safetySettings,
    generationConfig: {
      temperature: 0.3,
      topP: 0.8,
      maxOutputTokens: 1024,
    },
  });

  const responseText = result.response.text().trim();

  const jsonStr = responseText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const parsed = JSON.parse(jsonStr) as CarbonAnalysis;
  return parsed;
}

const CHAT_SYSTEM_PROMPT = `You are EcoLens, a friendly and knowledgeable environmental AI assistant.
You help users understand and reduce their carbon footprint.
You give specific, actionable advice.
You're encouraging, not preachy.
Keep responses concise (2-4 sentences) unless a detailed explanation is needed.
When asked about specific activities, estimate the CO2 impact in kg.`;

export async function* streamChatWithEcoAgent(
  message: string,
  history: Array<{ role: "user" | "model"; content: string }>
): AsyncGenerator<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not configured");

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash",
    systemInstruction: CHAT_SYSTEM_PROMPT,
  });

  const chat = model.startChat({
    history: history.map((h) => ({
      role: h.role,
      parts: [{ text: h.content }],
    })),
    safetySettings,
    generationConfig: { temperature: 0.7, maxOutputTokens: 512 },
  });

  const result = await chat.sendMessageStream(message);
  for await (const chunk of result.stream) {
    const text = chunk.text();
    if (text) yield text;
  }
}
