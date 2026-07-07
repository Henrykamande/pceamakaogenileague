import { Card, CardContent } from "@/components/ui/card";
import { StandingsLegend, StandingsTable } from "@/components/league/standings-table";
import { connectToDatabase } from "@/lib/db";
import { calculateStandings } from "@/lib/league";
import { Result } from "@/models/result";
import { Team } from "@/models/team";

export default async function LadiesTablePage() {
    await connectToDatabase();
    const teams = await Team.find({ active: true, competition: "Ladies" }).lean();
    const results = await Result.find({ competition: "Ladies" }).lean();
    const standings = calculateStandings(teams as never[], results as never[]);
    console.log(teams)
    return (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="mb-8">
                <p className="font-display text-sm font-semibold uppercase tracking-wider text-brand dark:text-accent">Standings</p>
                <h1 className="font-display text-4xl font-bold uppercase tracking-tight">Ladies League Table</h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">The ladies competition table is recalculated whenever results are saved.</p>
            </div>
            <Card>
                <CardContent className="p-0">
                    <StandingsTable standings={standings} teams={teams as never[]} />
                </CardContent>
            </Card>
            <StandingsLegend championLabel="Top of the table" relegationLabel="Bottom of the table" />
        </div>
    );
}
