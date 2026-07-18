import { useState } from "react";
import { Card, Badge } from "../components/ui";
import { getCalendarEvents } from "../utils";

export function EconomicCalendar() {
  const events = getCalendarEvents();
  const [filter, setFilter] = useState<"all" | "high" | "medium" | "low">("all");
  const [currency, setCurrency] = useState<string>("all");

  const filtered = events.filter((e) => {
    if (filter !== "all" && e.impact !== filter) return false;
    if (currency !== "all" && e.currency !== currency) return false;
    return true;
  });

  const currencies = ["all", ...new Set(events.map((e) => e.currency))];
  const impactColors = { high: "#FF3D5A", medium: "#FFB800", low: "#8A8F9E" };

  return (
    <div className="pb-8 relative max-w-3xl mx-auto">
      <div className="px-6 pt-6 pb-3">
        <div className="text-[9px] font-mono uppercase tracking-[0.2em] text-muted">// MARKET EVENTS</div>
        <div className="font-mono font-bold text-white text-lg">Economic Calendar</div>
      </div>

      <div className="px-6 space-y-4">
        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {(["all", "high", "medium", "low"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-[4px] text-[10px] font-mono font-bold tracking-wider uppercase border transition whitespace-nowrap cursor-pointer ${
                filter === f ? "bg-voltage/15 border-voltage/50 text-white" : "bg-card border-white/8 text-muted"
              }`}
            >
              {f === "all" ? "ALL" : f === "high" ? "🔴 HIGH" : f === "medium" ? "🟡 MEDIUM" : "⚪ LOW"}
            </button>
          ))}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {currencies.map((c) => (
            <button
              key={c}
              onClick={() => setCurrency(c)}
              className={`px-3 py-1.5 rounded-[4px] text-[10px] font-mono font-bold tracking-wider border transition whitespace-nowrap cursor-pointer ${
                currency === c ? "bg-electric/15 border-electric/50 text-white" : "bg-card border-white/8 text-muted"
              }`}
            >
              {c === "all" ? "ALL" : c}
            </button>
          ))}
        </div>

        {/* Events */}
        <div className="space-y-3">
          {filtered.map((ev) => (
            <Card key={ev.id} glow={impactColors[ev.impact]}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Badge color={impactColors[ev.impact]}>
                      {ev.impact === "high" ? "🔴 HIGH" : ev.impact === "medium" ? "🟡 MEDIUM" : "⚪ LOW"} IMPACT
                    </Badge>
                    <span className="font-mono text-[10px] text-muted">{ev.currency}</span>
                  </div>
                  <div className="font-mono font-bold text-white text-sm">{ev.event}</div>
                  <div className="font-num text-xs text-muted mt-1">
                    Previous: {ev.previous} · Forecast: {ev.forecast}
                    {ev.actual && <span className="text-win ml-2">Actual: {ev.actual}</span>}
                  </div>
                </div>
                <div className="font-num font-bold text-white text-sm">{ev.time}</div>
              </div>
            </Card>
          ))}
        </div>

        {/* Info */}
        <Card className="text-center">
          <div className="text-xs font-mono text-muted leading-relaxed">
            📡 Data from economic calendar feed. High-impact events are automatically checked in your pre-flight checklist.
          </div>
        </Card>
      </div>
    </div>
  );
}
