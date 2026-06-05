import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const logs = await sql`
      SELECT * FROM progress_logs 
      WHERE user_id = ${session.user.id} 
      ORDER BY logged_at DESC, created_at DESC
    `;

    return Response.json(logs);
  } catch (err) {
    return Response.json({ error: "Failed to fetch logs" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { image_url, condition_type, progress_percentage, notes, logged_at } =
      await request.json();

    const [log] = await sql`
      INSERT INTO progress_logs (user_id, image_url, condition_type, progress_percentage, notes, logged_at)
      VALUES (${session.user.id}, ${image_url}, ${condition_type}, ${progress_percentage}, ${notes}, ${logged_at || new Date().toISOString().split("T")[0]})
      RETURNING *
    `;

    return Response.json(log);
  } catch (err) {
    return Response.json({ error: "Failed to save log" }, { status: 500 });
  }
}
