import { Card, CardContent } from "@/components/ui/card";
import { connectToDatabase } from "@/lib/db";
import { Team } from "@/models/team";

export default async function TeamsPage() {
    await connectToDatabase();
    const teams = await Team.find({ active: true }).lean();

    return (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="mb-8">
                <h1 className="text-3xl font-semibold">Teams</h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">Meet the six clubs in the league and their assigned competitions.</p>
            </div>
            <div>
                {/* Unordered list with colored bullets */}
                <ul className="space-y-4">
                    {teams.map((team, idx) => {
                        const colors = ['#006B3F', '#F4B400', '#0f766e', '#c084fc', '#f97316', '#06b6d4'];
                        const dotColor = colors[idx % colors.length];
                        return (
                            <li key={team._id.toString()} className="flex items-start gap-4">
                                <span className="mt-2 block h-3 w-3 flex-shrink-0 rounded-full" style={{ backgroundColor: dotColor }} />
                                <div className="flex-1">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-lg font-semibold">{team.name}</p>
                                            <p className="text-sm text-slate-500">{team.shortName}</p>
                                        </div>
                                        <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">{team.competition}</span>
                                    </div>
                                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{team.venue || 'Venue TBC'}</p>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </div>
    );
}
