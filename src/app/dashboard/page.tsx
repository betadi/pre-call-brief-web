import { auth, signOut } from "@/lib/auth";
import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { BriefCard } from "@/components/brief-card";
import { ScanButton } from "@/components/scan-button";

export default async function Dashboard() {
  const session = await auth();
  if (!session?.user?.id) redirect("/");

  const { data: briefs } = await supabase
    .from("briefs")
    .select("*")
    .eq("user_id", session.user.id)
    .order("created_at", { ascending: false })
    .limit(20);

  const { data: slackConn } = await supabase
    .from("slack_connections")
    .select("team_name, channel")
    .eq("user_id", session.user.id)
    .single();

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Pre-Call Brief</h1>
          <p className="text-sm text-gray-500">{session.user.email}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/settings"
            className="text-sm text-gray-400 hover:text-white transition-colors"
          >
            Settings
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

      {!slackConn && (
        <div className="mb-6 rounded-lg border border-yellow-800 bg-yellow-950/30 p-4 text-sm text-yellow-300">
          Connect Slack to receive briefs automatically.{" "}
          <Link href="/settings" className="underline hover:text-white">
            Go to settings
          </Link>
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold">Recent Briefs</h2>
        <ScanButton />
      </div>

      {briefs && briefs.length > 0 ? (
        <div className="space-y-4">
          {briefs.map((brief) => (
            <BriefCard key={brief.id} brief={brief} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-gray-800 p-12 text-center text-gray-500">
          <p className="mb-2">No briefs yet.</p>
          <p className="text-sm">
            Click &quot;Scan Calendar&quot; to generate briefs for your upcoming
            meetings, or wait for the next automatic scan.
          </p>
        </div>
      )}
    </div>
  );
}
