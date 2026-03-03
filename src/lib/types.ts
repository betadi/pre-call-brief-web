export interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  start: string;
  attendees: string[];
}

export interface Counterparty {
  company_name: string;
  domain: string | null;
  attendee_emails: string[];
  event_title: string;
  event_time: string;
  event_id: string;
}

export interface Research {
  company_name: string;
  domain: string | null;
  overview: string;
  metrics: string;
  recent_news: string;
  sentiment: string;
  competitive_landscape: string;
  researched_at: string;
}

export interface Brief {
  id: string;
  user_id: string;
  event_id: string;
  company_name: string;
  event_title: string;
  event_time: string;
  content: string;
  created_at: string;
}

export interface SlackConnection {
  id: string;
  user_id: string;
  team_name: string;
  channel: string;
  webhook_url: string;
  created_at: string;
}
