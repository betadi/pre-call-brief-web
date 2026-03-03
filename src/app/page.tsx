import { auth, signIn } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await auth();

  if (session) {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-8">
        <div className="space-y-3">
          <h1 className="text-4xl font-bold tracking-tight">Pre-Call Brief</h1>
          <p className="text-gray-400 text-lg">
            AI-powered research briefs delivered before every crypto BD call.
          </p>
        </div>

        <div className="space-y-4 text-sm text-gray-500">
          <div className="flex items-start gap-3 text-left">
            <span className="text-blue-400 mt-0.5">1.</span>
            <span>Connect your Google Calendar</span>
          </div>
          <div className="flex items-start gap-3 text-left">
            <span className="text-blue-400 mt-0.5">2.</span>
            <span>We research every counterparty before your calls</span>
          </div>
          <div className="flex items-start gap-3 text-left">
            <span className="text-blue-400 mt-0.5">3.</span>
            <span>Get a structured brief in Slack with metrics, news, and talking points</span>
          </div>
        </div>

        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/dashboard" });
          }}
        >
          <button
            type="submit"
            className="w-full rounded-lg bg-white text-gray-900 px-6 py-3 font-medium hover:bg-gray-200 transition-colors cursor-pointer"
          >
            Sign in with Google
          </button>
        </form>

        <p className="text-xs text-gray-600">
          We only request read-only access to your calendar. No emails, no
          contacts.
        </p>
      </div>
    </div>
  );
}
