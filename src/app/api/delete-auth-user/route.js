import { getAuth } from "@/lib/firebase-admin";

export async function POST(request) {
  try {
    const { uid } = await request.json();
    if (!uid) return Response.json({ error: "UID required" }, { status: 400 });

    await getAuth().deleteUser(uid);
    return Response.json({ success: true });
  } catch (err) {
    // User already gone from Auth — treat as success
    if (err.code === "auth/user-not-found") return Response.json({ success: true });
    console.error("delete-auth-user error:", err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
