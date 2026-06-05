import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { message, history = [] } = await request.json();

    // 1. Context Retrieval (Simulating Graph RAG)
    // Extract potential keywords from message
    const keywords = message.split(" ").filter((w) => w.length > 4);

    // Find matching conditions, symptoms, or treatments
    const knowledgeContext = await sql`
      SELECT 
        c.name as condition, 
        c.description,
        array_agg(DISTINCT s.name) as symptoms,
        array_agg(DISTINCT t.name) as treatments
      FROM medical_conditions c
      LEFT JOIN condition_symptoms cs ON c.id = cs.condition_id
      LEFT JOIN medical_symptoms s ON cs.symptom_id = s.id
      LEFT JOIN condition_treatments ct ON c.id = ct.condition_id
      LEFT JOIN medical_treatments t ON ct.treatment_id = t.id
      WHERE c.name ILIKE ANY(${keywords.map((k) => `%${k}%`)})
      GROUP BY c.id
    `;

    // 2. Community RAG
    const communityContext = await sql`
      SELECT title, content, disease_tag 
      FROM posts 
      WHERE content ILIKE ANY(${keywords.map((k) => `%${k}%`)}) 
      LIMIT 3
    `;

    // Construct the context for AI
    const contextStr = `
      MEDICAL KNOWLEDGE BASE:
      ${knowledgeContext.map((k) => `- ${k.condition}: ${k.description}. Symptoms: ${k.symptoms.join(", ")}. Common Treatments: ${k.treatments.join(", ")}`).join("\n")}

      COMMUNITY EXPERIENCES:
      ${communityContext.map((p) => `- [Post: ${p.disease_tag}] ${p.title}: ${p.content.substring(0, 200)}...`).join("\n")}
    `;

    // 3. AI Completion
    const aiResponse = await fetch(
      `${process.env.NEXT_PUBLIC_CREATE_APP_URL}/integrations/google-gemini-2-5-pro/`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            {
              role: "system",
              content: `You are SkinNet Assistant, a specialist in skin health. 
            Use the provided context (Knowledge Base & Community Stories) to answer questions.
            ALWAYS include a medical disclaimer: "This is not medical advice. Consult a dermatologist."
            Cite community experiences when relevant. Keep it empathetic and professional.`,
            },
            ...history,
            {
              role: "system",
              content: `CONTEXT:\n${contextStr}`,
            },
            {
              role: "user",
              content: message,
            },
          ],
          stream: true,
        }),
      },
    );

    return aiResponse;
  } catch (err) {
    console.error("Chat error:", err);
    return Response.json({ error: "Failed to connect to AI" }, { status: 500 });
  }
}
