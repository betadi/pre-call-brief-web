export async function postToSlack(
  webhookUrl: string,
  brief: string
): Promise<boolean> {
  try {
    const resp = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: brief }),
    });
    return resp.ok;
  } catch (e) {
    console.error("Slack delivery failed:", e);
    return false;
  }
}
