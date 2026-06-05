import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { imageUrl } = await request.json();
    if (!imageUrl) {
      return Response.json({ error: "Image URL is required" }, { status: 400 });
    }

    // Call AI for screening
    // We'll use a system prompt that enforces medical disclaimer and structured analysis
    const aiResponse = await fetch(
      `${process.env.NEXT_PUBLIC_CREATE_APP_URL}/integrations/google-gemini-2-5-pro/`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            {
              role: "system",
              content:
                "You are an AI dermatology assistant. Analyze the skin image provided (via URL) and provide a screening. You must include a medical disclaimer. Supported conditions: Acne, Eczema, Psoriasis, Rosacea, Vitiligo, Melanoma, Fungal Infection, or Healthy Skin.",
            },
            {
              role: "user",
              content: `Analyze this skin image: ${imageUrl}. Provide the detected condition, confidence score (0-1), symptoms visible, precautions, and recommended treatments. Return valid JSON.`,
            },
          ],
          json_schema: {
            name: "skin_analysis",
            schema: {
              type: "object",
              properties: {
                condition_detected: { type: "string" },
                confidence_score: { type: "number" },
                symptoms: { type: "array", items: { type: "string" } },
                precautions: { type: "array", items: { type: "string" } },
                treatments: { type: "array", items: { type: "string" } },
                disclaimer: { type: "string" },
              },
              required: [
                "condition_detected",
                "confidence_score",
                "symptoms",
                "precautions",
                "treatments",
                "disclaimer",
              ],
              additionalProperties: false,
            },
          },
        }),
      },
    );

    if (!aiResponse.ok) {
      throw new Error("AI analysis failed");
    }

    const aiData = await aiResponse.json();
    const analysis = JSON.parse(aiData.choices[0].message.content);

    // Save to database
    const [screening] = await sql`
      INSERT INTO screenings (user_id, image_url, condition_detected, confidence_score, ai_analysis)
      VALUES (
        ${session.user.id}, 
        ${imageUrl}, 
        ${analysis.condition_detected}, 
        ${analysis.confidence_score}, 
        ${JSON.stringify(analysis)}
      )
      RETURNING *
    `;

    return Response.json(screening);
  } catch (err) {
    console.error("Screening error:", err);
    return Response.json(
      { error: "Analysis failed. Please try again." },
      { status: 500 },
    );
  }
}

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const screenings = await sql`
      SELECT * FROM screenings 
      WHERE user_id = ${session.user.id} 
      ORDER BY created_at DESC
    `;

    return Response.json(screenings);
  } catch (err) {
    return Response.json({ error: "Failed to fetch history" }, { status: 500 });
  }
}
