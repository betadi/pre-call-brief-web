import { supabase } from "./supabase";
import { getUpcomingEvents, extractCounterparty } from "./calendar";
import { researchCompany } from "./researcher";
import { generateBrief } from "./brief-generator";
import { postToSlack } from "./slack";
import { google } from "googleapis";

async function refreshAccessToken(user: {
  id: string;
  google_refresh_token: string;
}): Promise<string | null> {
  try {
    const oauth2 = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET
    );
    oauth2.setCredentials({ refresh_token: user.google_refresh_token });
    const { credentials } = await oauth2.refreshAccessToken();
    const newToken = credentials.access_token;

    if (newToken) {
      await supabase
        .from("users")
        .update({
          google_access_token: newToken,
          token_expires_at: credentials.expiry_date
            ? new Date(credentials.expiry_date).toISOString()
            : null,
        })
        .eq("id", user.id);
    }

    return newToken ?? null;
  } catch (e) {
    console.error(`Token refresh failed for user ${user.id}:`, e);
    return null;
  }
}

export async function runPipelineForUser(user: {
  id: string;
  email: string;
  google_access_token: string;
  google_refresh_token: string;
  token_expires_at: string | null;
}): Promise<{ briefed: number; errors: string[] }> {
  const errors: string[] = [];
  let accessToken = user.google_access_token;

  // Refresh token if expired
  const expiresAt = user.token_expires_at
    ? new Date(user.token_expires_at).getTime()
    : 0;
  if (Date.now() > expiresAt - 60_000) {
    const refreshed = await refreshAccessToken(user);
    if (!refreshed) {
      return { briefed: 0, errors: ["Failed to refresh Google token"] };
    }
    accessToken = refreshed;
  }

  // Get user's email domain for filtering
  const ownDomain = user.email.split("@")[1] ?? "";

  // Fetch upcoming events
  let events;
  try {
    events = await getUpcomingEvents(accessToken, 24);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    return { briefed: 0, errors: [`Calendar fetch failed: ${msg}`] };
  }

  // Check which events are already briefed
  const eventIds = events.map((e) => e.id);
  const { data: existing } = await supabase
    .from("briefs")
    .select("event_id")
    .eq("user_id", user.id)
    .in("event_id", eventIds);

  const briefedIds = new Set((existing ?? []).map((r) => r.event_id));

  // Get Slack connection
  const { data: slackConn } = await supabase
    .from("slack_connections")
    .select("webhook_url")
    .eq("user_id", user.id)
    .single();

  let briefed = 0;

  for (const event of events) {
    if (briefedIds.has(event.id)) continue;

    const counterparty = extractCounterparty(event, ownDomain);
    if (!counterparty) continue;

    try {
      // Research
      const research = await researchCompany(
        counterparty.company_name,
        counterparty.domain
      );

      // Generate brief
      const briefContent = await generateBrief(
        {
          company_name: counterparty.company_name,
          event_title: counterparty.event_title,
          event_time: counterparty.event_time,
        },
        research
      );

      // Save to DB
      await supabase.from("briefs").insert({
        user_id: user.id,
        event_id: event.id,
        company_name: counterparty.company_name,
        event_title: counterparty.event_title,
        event_time: counterparty.event_time,
        content: briefContent,
      });

      // Deliver to Slack
      if (slackConn?.webhook_url) {
        await postToSlack(slackConn.webhook_url, briefContent);
      }

      briefed++;
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      errors.push(`Failed to brief ${counterparty.company_name}: ${msg}`);
    }
  }

  return { briefed, errors };
}
