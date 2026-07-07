import { Trophy } from "lucide-react";
import { PlayerAvatar } from "@/components/league/player-avatar";
import { TeamCrest } from "@/components/league/team-crest";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export type TopScorer = {
    id: string;
    name: string;
    photo?: string;
    goals: number;
    teamName: string;
    teamShortName?: string;
    teamLogo?: string;
};

export function TopScorers({ title, scorers }: { title: string; scorers: TopScorer[] }) {
    const [leader, ...rest] = scorers;

    return (
        <Card>
            <CardHeader className="flex-row items-center justify-between">
                <CardTitle className="border-l-4 border-gold pl-3 font-display uppercase tracking-tight">{title}</CardTitle>
                <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold">
                    <Trophy className="h-4 w-4" /> Golden Boot
                </span>
            </CardHeader>
            <CardContent>
                {leader ? (
                    <div className="space-y-4">
                        {/* Featured top scorer */}
                        <div className="flex items-center gap-4 rounded-xl bg-gradient-to-r from-amber-50 to-transparent p-4 dark:from-amber-950/30">
                            <PlayerAvatar name={leader.name} photo={leader.photo} size="lg" />
                            <div className="min-w-0 flex-1">
                                <p className="truncate font-display text-xl font-bold uppercase tracking-tight">{leader.name}</p>
                                <div className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                                    <TeamCrest name={leader.teamName} shortName={leader.teamShortName} logo={leader.teamLogo} size="sm" />
                                    <span className="truncate">{leader.teamName}</span>
                                </div>
                            </div>
                            <div className="flex-shrink-0 text-center">
                                <p className="scoreline text-4xl text-gold">{leader.goals}</p>
                                <p className="text-xs uppercase tracking-wide text-slate-400">Goals</p>
                            </div>
                        </div>

                        {/* Runners-up */}
                        {rest.length > 0 && (
                            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                                {rest.map((scorer, index) => (
                                    <li key={scorer.id} className="flex items-center gap-3 py-2.5">
                                        <span className="w-5 text-center font-display text-sm font-semibold text-slate-400">{index + 2}</span>
                                        <PlayerAvatar name={scorer.name} photo={scorer.photo} size="md" />
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate font-medium">{scorer.name}</p>
                                            <p className="truncate text-xs text-slate-500">{scorer.teamName}</p>
                                        </div>
                                        <span className="scoreline text-lg text-slate-700 dark:text-slate-200">{scorer.goals}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                ) : (
                    <p className="text-sm text-slate-500">No scorer data recorded yet.</p>
                )}
            </CardContent>
        </Card>
    );
}
