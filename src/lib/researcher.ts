const SURF_API_URL = "https://api.asksurf.ai/surf-ai/v1/chat/completions";
const SURF_MODEL = "surf-1.5";

async function querySurf(question: string): Promise<string> {
  const apiKey = process.env.SURF_API_KEY;
  if (!apiKey) return "[Surf API key not configured]";

  try {
    const resp = await fetch(SURF_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: SURF_MODEL,
        messages: [{ role: "user", content: question }],
        stream: false,
      }),
      signal: AbortSignal.timeout(120_000),
    });

    if (!resp.ok) {
      return `[Surf API error: ${resp.status}]`;
    }

    const data = await resp.json();
    return data.choices?.[0]?.message?.content ?? "[No response from Surf]";
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error(`Surf API error: ${msg}`);
    return "[Research unavailable — Surf API error]";
  }
}

const RESEARCH_QUERIES: Record<string, string> = {
  overview:
    "Give me a comprehensive overview of {company} crypto project: what they do, what chain/ecosystem, key products, team background, and current status.",
  metrics:
    "What are the current key metrics for {company}? Include TVL, token price, market cap, trading volume, active users, and any other relevant on-chain metrics.",
  recent_news:
    "What are the most recent news, announcements, partnerships, and developments for {company} in the last 30 days?",
  sentiment:
    "What is the current social media sentiment and community discussion around {company}? Any notable trends or concerns?",
  competitive_landscape:
    "Who are {company}'s main competitors and how does {company} differentiate itself in its market segment?",
};

export async function researchCompany(
  companyName: string,
  domain: string | null
): Promise<Record<string, string>> {
  const context = domain ? `${companyName} (${domain})` : companyName;

  const entries = Object.entries(RESEARCH_QUERIES);
  const results = await Promise.all(
    entries.map(async ([key, template]) => {
      const question = template.replace(/{company}/g, context);
      const answer = await querySurf(question);
      return [key, answer] as const;
    })
  );

  const research: Record<string, string> = Object.fromEntries(results);
  research.company_name = companyName;
  research.domain = domain ?? "";
  research.researched_at = new Date().toISOString();

  return research;
}

export { querySurf };
