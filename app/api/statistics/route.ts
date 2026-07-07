import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Result } from "@/models/result";

const totalGoalsOf = (r: { homeGoals: number; awayGoals: number }) => r.homeGoals + r.awayGoals;
const marginOf = (r: { homeGoals: number; awayGoals: number }) => Math.abs(r.homeGoals - r.awayGoals);

export async function GET() {
    await connectToDatabase();
    const results = await Result.find().lean();

    let highestScoringMatch: (typeof results)[number] | null = null;
    let biggestWin: (typeof results)[number] | null = null;
    let totalGoals = 0;

    for (const result of results) {
        totalGoals += totalGoalsOf(result);
        if (!highestScoringMatch || totalGoalsOf(result) > totalGoalsOf(highestScoringMatch)) {
            highestScoringMatch = result;
        }
        if (!biggestWin || marginOf(result) > marginOf(biggestWin)) {
            biggestWin = result;
        }
    }

    return NextResponse.json({ highestScoringMatch, biggestWin, totalGoals });
}
