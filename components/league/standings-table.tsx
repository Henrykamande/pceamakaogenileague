import { FormGuide } from "@/components/league/form-guide";
import { TeamCrest } from "@/components/league/team-crest";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { StandingsRow } from "@/lib/league";
import { cn } from "@/lib/utils";

type CrestInfo = { shortName?: string; logo?: string };

export function StandingsTable({
    standings,
    teams = [],
    championSpots = 1,
    relegationSpots = 1,
    compact = false,
}: {
    standings: StandingsRow[];
    teams?: { _id: { toString(): string }; shortName?: string; logo?: string }[];
    championSpots?: number;
    relegationSpots?: number;
    compact?: boolean;
}) {
    const crestMap = new Map<string, CrestInfo>(
        teams.map((team) => [team._id.toString(), { shortName: team.shortName, logo: team.logo }]),
    );
    const total = standings.length;

    return (
        <div className="overflow-x-auto">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-10 text-center">#</TableHead>
                        <TableHead>Club</TableHead>
                        <TableHead className="text-center">P</TableHead>
                        {!compact && <TableHead className="text-center">W</TableHead>}
                        {!compact && <TableHead className="text-center">D</TableHead>}
                        {!compact && <TableHead className="text-center">L</TableHead>}
                        {!compact && <TableHead className="text-center">GF</TableHead>}
                        {!compact && <TableHead className="text-center">GA</TableHead>}
                        <TableHead className="text-center">GD</TableHead>
                        <TableHead className="text-center">Pts</TableHead>
                        {!compact && <TableHead className="hidden text-center sm:table-cell">Form</TableHead>}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {standings.map((row) => {
                        const crest = crestMap.get(row.teamId);
                        const isChampion = row.position <= championSpots;
                        const isRelegation = row.position > total - relegationSpots;
                        return (
                            <TableRow
                                key={row.teamId}
                                className={cn(
                                    isChampion && "bg-amber-50/60 dark:bg-amber-950/20",
                                    isRelegation && "bg-red-50/50 dark:bg-red-950/20",
                                )}
                            >
                                <TableCell
                                    className={cn(
                                        "border-l-4 border-transparent text-center font-display font-semibold",
                                        isChampion && "border-l-[var(--zone-champion)]",
                                        isRelegation && "border-l-[var(--zone-relegation)]",
                                    )}
                                >
                                    {row.position}
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                        <TeamCrest name={row.teamName} shortName={crest?.shortName} logo={crest?.logo} size="sm" />
                                        <span className="font-medium">{row.teamName}</span>
                                    </div>
                                </TableCell>
                                <TableCell className="text-center tabular-nums">{row.played}</TableCell>
                                {!compact && <TableCell className="text-center tabular-nums">{row.wins}</TableCell>}
                                {!compact && <TableCell className="text-center tabular-nums">{row.draws}</TableCell>}
                                {!compact && <TableCell className="text-center tabular-nums">{row.losses}</TableCell>}
                                {!compact && <TableCell className="text-center tabular-nums">{row.goalsFor}</TableCell>}
                                {!compact && <TableCell className="text-center tabular-nums">{row.goalsAgainst}</TableCell>}
                                <TableCell className="text-center tabular-nums">
                                    {row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}
                                </TableCell>
                                <TableCell className="text-center font-display text-base font-bold">{row.points}</TableCell>
                                {!compact && (
                                    <TableCell className="hidden sm:table-cell">
                                        <FormGuide form={row.form} className="justify-center" />
                                    </TableCell>
                                )}
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
        </div>
    );
}

const COLUMN_KEY: { abbr: string; label: string }[] = [
    { abbr: "P", label: "Played" },
    { abbr: "W", label: "Wins" },
    { abbr: "D", label: "Draws" },
    { abbr: "L", label: "Losses" },
    { abbr: "GF", label: "Goals For" },
    { abbr: "GA", label: "Goals Against" },
    { abbr: "GD", label: "Goal Difference" },
    { abbr: "Pts", label: "Points" },
    { abbr: "Form", label: "Last 5 results (most recent right)" },
];

export function StandingsLegend({
    championLabel = "Leader",
    relegationLabel = "Bottom",
}: {
    championLabel?: string;
    relegationLabel?: string;
}) {
    return (
        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            <p className="font-display text-xs font-semibold uppercase tracking-wider text-slate-500">Key</p>

            <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3 lg:grid-cols-4">
                {COLUMN_KEY.map((item) => (
                    <div key={item.abbr} className="flex items-baseline gap-2">
                        <span className="font-display font-semibold text-foreground">{item.abbr}</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">= {item.label}</span>
                    </div>
                ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-200 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <span className="flex items-center gap-2">
                    <span className="inline-block h-3 w-1.5 rounded-sm" style={{ backgroundColor: "var(--zone-champion)" }} />
                    {championLabel}
                </span>
                <span className="flex items-center gap-2">
                    <span className="inline-block h-3 w-1.5 rounded-sm" style={{ backgroundColor: "var(--zone-relegation)" }} />
                    {relegationLabel}
                </span>
                <span className="flex items-center gap-1.5">
                    Form:
                    <span className="flex h-4 w-4 items-center justify-center rounded-sm bg-emerald-500 text-[10px] font-semibold text-white">W</span>
                    <span className="flex h-4 w-4 items-center justify-center rounded-sm bg-slate-400 text-[10px] font-semibold text-white dark:bg-slate-600">D</span>
                    <span className="flex h-4 w-4 items-center justify-center rounded-sm bg-red-500 text-[10px] font-semibold text-white">L</span>
                </span>
            </div>
        </div>
    );
}
