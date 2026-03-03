import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { runPipelineForUser } from "@/lib/pipeline";

// GET: Fetch user's briefs
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: briefs } = await supabase
    .from("briefs")
    .select("*")
    .eq("user_id", session.user.id)
    .order("created_at", { ascending: false })
    .limit(20);

  return NextResponse.json({ briefs: briefs ?? [] });
}

// POST: Trigger manual research for a company or run calendar scan
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  // If triggering a calendar scan
  if (body.action === "scan_calendar") {
    const { data: user } = await supabase
      .from("users")
      .select("id, email, google_access_token, google_refresh_token, token_expires_at")
      .eq("id", session.user.id)
      .single();

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const result = await runPipelineForUser(user);
    return NextResponse.json(result);
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
