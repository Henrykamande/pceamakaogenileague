import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { connectToDatabase } from "@/lib/db";
import { Result } from "@/models/result";
import { Team } from "@/models/team";

export default async function StatisticsPage() {
    await connectToDatabase();
    const results = await Result.find().lean();
    const teams = await Team.find({ active: true }).lean();

    const highestScoringMatch = [...results].sort((a, b) => (a.homeGoals + a.awayGoals) - (b.homeGoals + b.awayGoals)).at(-1);
    const biggestWin = [...results].sort((a, b) => Math.abs(a.homeGoals - a.awayGoals) - Math.abs(b.homeGoals - b.awayGoals)).at(-1);
    const totalGoals = results.reduce((sum, result) => sum + result.homeGoals + result.awayGoals, 0);
    const cleanSheets = results.filter((result) => result.homeGoals === 0 || result.awayGoals === 0).length;

    return (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="mb-8">
                <h1 className="text-3xl font-semibold">Statistics</h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">A compact snapshot of match and team performance.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <Card><CardContent className="py-6"><p className="text-sm text-slate-500">Highest scoring match</p><p className="mt-2 text-xl font-semibold">{highestScoringMatch ? `${highestScoringMatch.homeGoals}-${highestScoringMatch.awayGoals}` : "—"}</p></CardContent></Card>
                <Card><CardContent className="py-6"><p className="text-sm text-slate-500">Biggest win</p><p className="mt-2 text-xl font-semibold">{biggestWin ? `${Math.abs(biggestWin.homeGoals - biggestWin.awayGoals)} goals` : "—"}</p></CardContent></Card>
                <Card><CardContent className="py-6"><p className="text-sm text-slate-500">Total goals</p><p className="mt-2 text-xl font-semibold">{totalGoals}</p></CardContent></Card>
                <Card><CardContent className="py-6"><p className="text-sm text-slate-500">Clean sheets</p><p className="mt-2 text-xl font-semibold">{cleanSheets}</p></CardContent></Card>
            </div>
            <Card className="mt-6">
                <CardHeader><CardTitle>Teams covered</CardTitle></CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-2">
                        {teams.map((team) => <span key={team._id.toString()} className="rounded-full border border-slate-200 px-3 py-1 text-sm dark:border-slate-800">{team.name}</span>)}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
