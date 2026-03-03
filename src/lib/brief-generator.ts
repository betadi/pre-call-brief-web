import { querySurf } from "./researcher";

export async function generateBrief(
  counterparty: {
    company_name: string;
    event_title: string;
    event_time: string;
  },
  research: Record<string, string>
): Promise<string> {
  const { company_name, event_title, event_time } = counterparty;

  const prompt = `I have the following research on ${company_name} for an upcoming BD meeting.
Synthesize it into a concise pre-call brief.

Meeting: ${event_title} at ${event_time}

Research data:

PROJECT OVERVIEW:
${research.overview ?? "N/A"}

KEY METRICS:
${research.metrics ?? "N/A"}

RECENT NEWS:
${research.recent_news ?? "N/A"}

SOCIAL SENTIMENT:
${research.sentiment ?? "N/A"}

COMPETITIVE LANDSCAPE:
${research.competitive_landscape ?? "N/A"}

---

Format the brief exactly like this:

# Pre-Call Brief: ${company_name}
**Meeting**: ${event_title} | ${event_time}

## At a Glance
- **What they do**: [1 sentence]
- **Ecosystem**: [chain/ecosystem]
- **Key metric**: [single most impressive/relevant metric]
- **Vibe check**: [Bullish/Neutral/Bearish — 1 sentence why]

## Key Talking Points
3-4 bullet points of specific things to bring up in the conversation, based on their recent news and current status.

## Potential Collaboration Angles
2-3 specific, concrete ways our team could work with this project.

## Watch Out For
1-2 risks, controversies, or sensitive topics to be aware of.

## Quick Stats
A compact table of their key metrics (TVL, token price, users, etc.)

Keep the entire brief under 400 words. Be specific, not generic.`;

  return querySurf(prompt);
}
