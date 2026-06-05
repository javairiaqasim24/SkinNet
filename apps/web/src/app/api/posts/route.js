import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const tag = searchParams.get("tag");

    let query = `
      SELECT posts.*, auth_users.name as author_name, auth_users.image as author_image,
      (SELECT COUNT(*) FROM post_likes WHERE post_id = posts.id) as likes_count,
      (SELECT COUNT(*) FROM comments WHERE post_id = posts.id) as comments_count
      FROM posts 
      JOIN auth_users ON posts.user_id = auth_users.id
    `;

    const params = [];
    if (tag) {
      query += ` WHERE disease_tag = $1`;
      params.push(tag);
    }

    query += ` ORDER BY posts.created_at DESC`;

    const posts = await sql(query, params);
    return Response.json(posts);
  } catch (err) {
    console.error("Fetch posts error:", err);
    return Response.json({ error: "Failed to fetch posts" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { title, content, disease_tag, images, treatment_details } =
      await request.json();

    const [post] = await sql`
      INSERT INTO posts (user_id, title, content, disease_tag, images, treatment_details)
      VALUES (${session.user.id}, ${title}, ${content}, ${disease_tag}, ${images || []}, ${JSON.stringify(treatment_details || {})})
      RETURNING *
    `;

    return Response.json(post);
  } catch (err) {
    console.error("Create post error:", err);
    return Response.json({ error: "Failed to create post" }, { status: 500 });
  }
}
