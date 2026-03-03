"use client";

interface SlackConnection {
  team_name: string;
  channel: string;
  webhook_url: string;
}

const SLACK_CLIENT_ID = process.env.NEXT_PUBLIC_SLACK_CLIENT_ID ?? "";

export function SlackConnect({
  connection,
}: {
  connection: SlackConnection | null;
}) {
  if (connection) {
    return (
      <div>
        <div className="flex items-center gap-2 text-sm">
          <span className="inline-block w-2 h-2 rounded-full bg-green-500" />
          <span className="text-green-400">
            Connected to {connection.team_name} &middot; #{connection.channel}
          </span>
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Briefs will be posted to this channel automatically.
        </p>
      </div>
    );
  }

  const redirectUri = encodeURIComponent(
    `https://pre-call-brief-web.vercel.app/api/slack/callback`
  );
  const slackUrl = `https://slack.com/oauth/v2/authorize?client_id=${SLACK_CLIENT_ID}&scope=incoming-webhook&redirect_uri=${redirectUri}`;

  return (
    <div>
      <p className="text-sm text-gray-400 mb-3">
        Connect Slack to receive briefs in a channel before your calls.
      </p>
      <a
        href={slackUrl}
        className="inline-block rounded-lg bg-white text-gray-900 px-4 py-2 text-sm font-medium hover:bg-gray-200 transition-colors"
      >
        Add to Slack
      </a>
    </div>
  );
}
