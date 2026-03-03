import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  const code = req.nextUrl.searchParams.get("code");
  if (!code) {
    return NextResponse.redirect(new URL("/settings?error=no_code", req.url));
  }

  // Exchange code for webhook
  try {
    const resp = await fetch("https://slack.com/api/oauth.v2.access", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: process.env.SLACK_CLIENT_ID!,
        client_secret: process.env.SLACK_CLIENT_SECRET!,
        code,
        redirect_uri: `${req.nextUrl.origin}/api/slack/callback`,
      }),
    });

    const data = await resp.json();

    if (!data.ok) {
      console.error("Slack OAuth error:", data.error);
      return NextResponse.redirect(
        new URL(`/settings?error=${data.error}`, req.url)
      );
    }

    const webhookUrl = data.incoming_webhook?.url;
    const channel = data.incoming_webhook?.channel ?? "";
    const teamName = data.team?.name ?? "";

    if (!webhookUrl) {
      return NextResponse.redirect(
        new URL("/settings?error=no_webhook", req.url)
      );
    }

    // Upsert Slack connection
    await supabase.from("slack_connections").upsert(
      {
        user_id: session.user.id,
        webhook_url: webhookUrl,
        channel,
        team_name: teamName,
      },
      { onConflict: "user_id" }
    );

    return NextResponse.redirect(new URL("/settings?slack=connected", req.url));
  } catch (e) {
    console.error("Slack OAuth exchange failed:", e);
    return NextResponse.redirect(
      new URL("/settings?error=exchange_failed", req.url)
    );
  }
}
