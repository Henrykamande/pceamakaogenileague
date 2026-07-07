import { MapPin } from "lucide-react";
import { TeamCrest } from "@/components/league/team-crest";
import { cn } from "@/lib/utils";

type Side = { name: string; shortName?: string; logo?: string };

const statusStyles: Record<string, string> = {
    Live: "bg-red-600 text-white animate-live-pulse",
    Completed: "bg-slate-700 text-white dark:bg-slate-600",
    Upcoming: "bg-emerald-600 text-white",
    Postponed: "bg-amber-500 text-white",
    Cancelled: "bg-red-500/80 text-white",
};

const statusLabel: Record<string, string> = {
    Live: "LIVE",
    Completed: "FT",
    Upcoming: "UPCOMING",
    Postponed: "POSTPONED",
    Cancelled: "CANCELLED",
};

export function MatchCard({
    competition,
    home,
    away,
    homeGoals,
    awayGoals,
    status,
    dateLabel,
    centerLabel,
    venue,
}: {
    competition: string;
    home: Side;
    away: Side;
    homeGoals?: number;
    awayGoals?: number;
    status?: string;
    dateLabel?: string;
    /** Shown in the score slot when there is no score yet (e.g. kickoff time). */
    centerLabel?: string;
    venue?: string;
}) {
    const hasScore = typeof homeGoals === "number" && typeof awayGoals === "number";
    const homeWin = hasScore && homeGoals! > awayGoals!;
    const awayWin = hasScore && awayGoals! > homeGoals!;

    return (
        <div className="card-lift rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2 dark:border-slate-800">
                <span className="font-display text-xs font-semibold uppercase tracking-wider text-brand dark:text-accent">
                    {competition}
                </span>
                {status && (
                    <span className={cn("rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide", statusStyles[status] ?? "bg-slate-200 text-slate-700")}>
                        {statusLabel[status] ?? status}
                    </span>
                )}
            </div>

            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-5">
                {/* Home */}
                <div className="flex items-center gap-3">
                    <TeamCrest name={home.name} shortName={home.shortName} logo={home.logo} size="md" />
                    <span className={cn("font-medium", homeWin && "font-semibold")}>{home.name}</span>
                </div>

                {/* Score / kickoff */}
                <div className="px-3 text-center">
                    {hasScore ? (
                        <div className="scoreline flex items-center gap-2 text-2xl">
                            <span className={cn(!homeWin && "text-slate-400")}>{homeGoals}</span>
                            <span className="text-slate-300">-</span>
                            <span className={cn(!awayWin && "text-slate-400")}>{awayGoals}</span>
                        </div>
                    ) : (
                        <span className="font-display text-sm font-semibold text-slate-500">{centerLabel ?? "vs"}</span>
                    )}
                </div>

                {/* Away */}
                <div className="flex items-center justify-end gap-3 text-right">
                    <span className={cn("font-medium", awayWin && "font-semibold")}>{away.name}</span>
                    <TeamCrest name={away.name} shortName={away.shortName} logo={away.logo} size="md" />
                </div>
            </div>

            {(dateLabel || venue) && (
                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-slate-100 px-4 py-2 text-xs text-slate-500 dark:border-slate-800">
                    {dateLabel && <span>{dateLabel}</span>}
                    {venue && (
                        <span className="flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300">
                            <MapPin className="h-3.5 w-3.5 text-red" aria-hidden />
                            <span className="uppercase tracking-wide text-slate-400 dark:text-slate-500">Venue:</span>
                            {venue}
                        </span>
                    )}
                </div>
            )}
        </div>
    );
}
