"use client";

import { useState } from "react";
import type { Brief } from "@/lib/types";

export function BriefCard({ brief }: { brief: Brief }) {
  const [expanded, setExpanded] = useState(false);

  const eventDate = brief.event_time
    ? new Date(brief.event_time).toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "N/A";

  const createdDate = new Date(brief.created_at).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <div className="rounded-lg border border-gray-800 overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-4 hover:bg-gray-900/50 transition-colors cursor-pointer"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold">{brief.company_name}</h3>
            <p className="text-sm text-gray-500">
              {brief.event_title} &middot; {eventDate}
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-gray-600">Briefed {createdDate}</span>
            <div className="text-gray-600 mt-1">{expanded ? "−" : "+"}</div>
          </div>
        </div>
      </button>

      {expanded && (
        <div className="border-t border-gray-800 p-4">
          <div className="prose prose-invert prose-sm max-w-none whitespace-pre-wrap text-gray-300">
            {brief.content}
          </div>
        </div>
      )}
    </div>
  );
}
