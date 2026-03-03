"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function ScanButton() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const router = useRouter();

  async function handleScan() {
    setLoading(true);
    setResult(null);

    try {
      const resp = await fetch("/api/briefs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "scan_calendar" }),
      });
      const data = await resp.json();

      if (data.briefed > 0) {
        setResult(`Generated ${data.briefed} new brief(s)`);
        router.refresh();
      } else if (data.errors?.length) {
        setResult(data.errors[0]);
      } else {
        setResult("No new meetings to brief");
      }
    } catch {
      setResult("Scan failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      {result && <span className="text-xs text-gray-500">{result}</span>}
      <button
        onClick={handleScan}
        disabled={loading}
        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        {loading ? "Scanning..." : "Scan Calendar"}
      </button>
    </div>
  );
}
