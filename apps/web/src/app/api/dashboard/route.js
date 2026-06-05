import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // Get statistics
    const [screenings, progress, recentPosts] = await sql.transaction([
      sql`SELECT * FROM screenings WHERE user_id = ${userId} ORDER BY created_at DESC LIMIT 5`,
      sql`SELECT progress_percentage, logged_at FROM progress_logs WHERE user_id = ${userId} ORDER BY logged_at ASC LIMIT 10`,
      sql`SELECT posts.*, auth_users.name as author_name, auth_users.image as author_image 
          FROM posts 
          JOIN auth_users ON posts.user_id = auth_users.id
          ORDER BY posts.created_at DESC LIMIT 3`,
    ]);

    // Aggregate stats
    const totalScreenings = (
      await sql`SELECT COUNT(*) FROM screenings WHERE user_id = ${userId}`
    )[0].count;
    const diseaseDistribution = await sql`
      SELECT condition_detected, COUNT(*) as count 
      FROM screenings 
      WHERE user_id = ${userId} 
      GROUP BY condition_detected
    `;

    return Response.json({
      recentScreenings: screenings,
      progressHistory: progress,
      communityFeed: recentPosts,
      stats: {
        totalScreenings,
        diseaseDistribution,
      },
    });
  } catch (err) {
    console.error("Dashboard data error:", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
