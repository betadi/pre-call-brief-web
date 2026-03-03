import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { runPipelineForUser } from "@/lib/pipeline";

export async function GET(req: NextRequest) {
  // Verify cron secret
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Get all users with valid Google tokens
  const { data: users, error } = await supabase
    .from("users")
    .select("id, email, google_access_token, google_refresh_token, token_expires_at")
    .not("google_refresh_token", "is", null);

  if (error || !users) {
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }

  const results = [];
  for (const user of users) {
    const result = await runPipelineForUser(user);
    results.push({ user: user.email, ...result });
  }

  return NextResponse.json({ processed: users.length, results });
}
