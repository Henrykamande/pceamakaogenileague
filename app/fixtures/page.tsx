import { MatchCard } from "@/components/league/match-card";
import { connectToDatabase } from "@/lib/db";
import { Fixture } from "@/models/fixture";
import { Team } from "@/models/team";

export default async function FixturesPage() {
    await connectToDatabase();
    const fixtures = await Fixture.find().sort({ kickoff: 1 }).lean();
    const teams = await Team.find({ active: true }).lean();
    const teamOf = (id: unknown) => teams.find((team) => team._id.toString() === String(id));

    // Group fixtures by calendar day for a matchday-style layout.
    const groups = new Map<string, typeof fixtures>();
    for (const fixture of fixtures) {
        const key = new Date(fixture.kickoff).toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" });
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key)!.push(fixture);
    }

    return (
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="mb-8">
                <p className="font-display text-sm font-semibold uppercase tracking-wider text-brand dark:text-accent">Matchday</p>
                <h1 className="font-display text-4xl font-bold uppercase tracking-tight">Fixtures</h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">Browse the upcoming and completed fixtures for the current season.</p>
            </div>

            {fixtures.length ? (
                <div className="space-y-8">
                    {[...groups.entries()].map(([day, dayFixtures]) => (
                        <section key={day}>
                            <h2 className="mb-3 font-display text-sm font-semibold uppercase tracking-wider text-slate-500">{day}</h2>
                            <div className="grid gap-3">
                                {dayFixtures.map((fixture) => {
                                    const home = teamOf(fixture.homeTeam);
                                    const away = teamOf(fixture.awayTeam);
                                    return (
                                        <MatchCard
                                            key={fixture._id.toString()}
                                            competition={fixture.competition}
                                            home={{ name: home?.name || "Home", shortName: home?.shortName, logo: home?.logo }}
                                            away={{ name: away?.name || "Away", shortName: away?.shortName, logo: away?.logo }}
                                            status={fixture.status}
                                            centerLabel={new Date(fixture.kickoff).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                            venue={fixture.venue || "Venue TBC"}
                                        />
                                    );
                                })}
                            </div>
                        </section>
                    ))}
                </div>
            ) : (
                <p className="text-slate-500">No fixtures recorded yet.</p>
            )}
        </div>
    );
}
