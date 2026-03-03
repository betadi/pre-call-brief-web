import { auth, signOut } from "@/lib/auth";
import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { SlackConnect } from "@/components/slack-connect";

export default async function Settings() {
  const session = await auth();
  if (!session?.user?.id) redirect("/");

  const { data: slackConn } = await supabase
    .from("slack_connections")
    .select("*")
    .eq("user_id", session.user.id)
    .single();

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="text-sm text-gray-500">{session.user.email}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="text-sm text-gray-400 hover:text-white transition-colors"
          >
            Dashboard
          </Link>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/" });
            }}
          >
            <button
              type="submit"
              className="text-sm text-gray-500 hover:text-white transition-colors cursor-pointer"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      <div className="space-y-8">
        {/* Google Calendar */}
        <section className="rounded-lg border border-gray-800 p-6">
          <h2 className="text-lg font-semibold mb-2">Google Calendar</h2>
          <div className="flex items-center gap-2 text-sm">
            <span className="inline-block w-2 h-2 rounded-full bg-green-500" />
            <span className="text-green-400">
              Connected as {session.user.email}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Read-only access to your calendar. We check for upcoming meetings
            every 12 hours.
          </p>
        </section>

        {/* Slack */}
        <section className="rounded-lg border border-gray-800 p-6">
          <h2 className="text-lg font-semibold mb-2">Slack</h2>
          <SlackConnect connection={slackConn} />
        </section>

        {/* How it works */}
        <section className="rounded-lg border border-gray-800 p-6">
          <h2 className="text-lg font-semibold mb-3">How it works</h2>
          <ul className="space-y-2 text-sm text-gray-400">
            <li>
              Every 12 hours, we scan your calendar for meetings in the next 24
              hours.
            </li>
            <li>
              For each external meeting, we identify the counterparty from
              attendee emails and event title.
            </li>
            <li>
              We research the company using Surf AI — project overview, metrics,
              news, sentiment, and competitive landscape.
            </li>
            <li>
              A structured brief is generated and delivered to your Slack
              channel.
            </li>
            <li>
              Each meeting is only briefed once — reruns skip already-covered
              events.
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
