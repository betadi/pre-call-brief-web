import { google } from "googleapis";
import type { CalendarEvent, Counterparty } from "./types";

const COUNTERPARTY_PATTERNS = [
  /(?:call|meeting|intro|sync|chat|demo)\s*(?:with|:)\s*(.+)/i,
  /(.+?)\s*(?:x|<>|\/|&)\s*(?:surf|cybertinolab)/i,
  /(?:surf|cybertinolab)\s*(?:x|<>|\/|&)\s*(.+)/i,
  /(.+?)\s*(?:intro|call|sync|meeting|demo|catchup)/i,
];

export async function getUpcomingEvents(
  accessToken: string,
  hoursAhead: number = 24
): Promise<CalendarEvent[]> {
  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: accessToken });

  const calendar = google.calendar({ version: "v3", auth });
  const now = new Date();
  const timeMax = new Date(now.getTime() + hoursAhead * 60 * 60 * 1000);

  const res = await calendar.events.list({
    calendarId: "primary",
    timeMin: now.toISOString(),
    timeMax: timeMax.toISOString(),
    singleEvents: true,
    orderBy: "startTime",
  });

  return (res.data.items ?? []).map((item) => ({
    id: item.id ?? "",
    title: item.summary ?? "",
    description: item.description ?? "",
    start: item.start?.dateTime ?? item.start?.date ?? "",
    attendees: (item.attendees ?? []).map((a) => a.email ?? ""),
  }));
}

export function extractCounterparty(
  event: CalendarEvent,
  ownDomain: string
): Counterparty | null {
  const externalEmails = event.attendees.filter(
    (e) => e && e.includes("@") && !e.endsWith(`@${ownDomain}`)
  );

  if (externalEmails.length === 0) return null;

  const domains = [...new Set(externalEmails.map((e) => e.split("@")[1]))];
  const domain = domains[0] ?? null;
  const companyFromDomain = domain
    ? domain.split(".")[0].charAt(0).toUpperCase() + domain.split(".")[0].slice(1)
    : null;

  let companyFromTitle: string | null = null;
  for (const pattern of COUNTERPARTY_PATTERNS) {
    const match = event.title.match(pattern);
    if (match) {
      companyFromTitle = match[1].trim().replace(/^[-–—:\s]+|[-–—:\s]+$/g, "");
      break;
    }
  }

  const companyName = companyFromTitle || companyFromDomain;
  if (!companyName) return null;

  return {
    company_name: companyName,
    domain,
    attendee_emails: externalEmails,
    event_title: event.title,
    event_time: event.start,
    event_id: event.id,
  };
}
