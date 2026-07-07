import { MatchCard } from "@/components/league/match-card";
import { connectToDatabase } from "@/lib/db";
import { Result } from "@/models/result";
import { Team } from "@/models/team";

export default async function ResultsPage() {
    await connectToDatabase();
    const results = await Result.find().sort({ matchDate: -1 }).lean();
    const teams = await Team.find({ active: true }).lean();
    const teamOf = (id: unknown) => teams.find((team) => team._id.toString() === String(id));

    // Group results by calendar day, newest first.
    const groups = new Map<string, typeof results>();
    for (const result of results) {
        const key = new Date(result.matchDate).toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" });
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key)!.push(result);
    }

    return (
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="mb-8">
                <p className="font-display text-sm font-semibold uppercase tracking-wider text-brand dark:text-accent">Full time</p>
                <h1 className="font-display text-4xl font-bold uppercase tracking-tight">Results</h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">Review completed matches and their scorelines.</p>
            </div>

            {results.length ? (
                <div className="space-y-8">
                    {[...groups.entries()].map(([day, dayResults]) => (
                        <section key={day}>
                            <h2 className="mb-3 font-display text-sm font-semibold uppercase tracking-wider text-slate-500">{day}</h2>
                            <div className="grid gap-3">
                                {dayResults.map((result) => {
                                    const home = teamOf(result.homeTeam);
                                    const away = teamOf(result.awayTeam);
                                    return (
                                        <MatchCard
                                            key={result._id.toString()}
                                            competition={result.competition}
                                            home={{ name: home?.name || "Home", shortName: home?.shortName, logo: home?.logo }}
                                            away={{ name: away?.name || "Away", shortName: away?.shortName, logo: away?.logo }}
                                            homeGoals={result.homeGoals}
                                            awayGoals={result.awayGoals}
                                            status="Completed"
                                            venue={result.venue || "Venue TBC"}
                                        />
                                    );
                                })}
                            </div>
                        </section>
                    ))}
                </div>
            ) : (
                <p className="text-slate-500">No results recorded yet.</p>
            )}
        </div>
    );
}
