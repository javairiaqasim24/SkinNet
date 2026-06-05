import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET() {
  try {
    const session = await auth();
    // In a real app, check role. Here we'll just allow any authenticated user for the demo,
    // but typically you'd gate this strictly.
    if (!session?.user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [userCount, postCount, screeningCount] = await sql.transaction([
      sql`SELECT COUNT(*) FROM auth_users`,
      sql`SELECT COUNT(*) FROM posts`,
      sql`SELECT COUNT(*) FROM screenings`,
    ]);

    const diseaseStats = await sql`
      SELECT condition_detected as name, COUNT(*) as value 
      FROM screenings 
      GROUP BY condition_detected
    `;

    const recentReports = await sql`
      SELECT posts.id, posts.title, auth_users.name as author, posts.created_at
      FROM posts
      JOIN auth_users ON posts.user_id = auth_users.id
      ORDER BY posts.created_at DESC
      LIMIT 10
    `;

    return Response.json({
      summary: {
        users: userCount[0].count,
        posts: postCount[0].count,
        screenings: screeningCount[0].count,
      },
      diseaseStats,
      recentReports,
    });
  } catch (err) {
    return Response.json(
      { error: "Failed to fetch admin data" },
      { status: 500 },
    );
  }
}
