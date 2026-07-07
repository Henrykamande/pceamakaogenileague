import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { calculateStandings } from "@/lib/league";
import { Result } from "@/models/result";
import { Season } from "@/models/season";
import { Team } from "@/models/team";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const competition = searchParams.get("competition");
    let seasonId = searchParams.get("seasonId");

    // Default to the active season when none is specified.
    if (!seasonId) {
        const activeSeason = await Season.findOne({ active: true }).lean();
        seasonId = activeSeason?._id.toString() ?? null;
    }

    const teamFilter: Record<string, unknown> = { active: true };
    const resultFilter: Record<string, unknown> = {};
    if (competition === "Men" || competition === "Ladies") {
        teamFilter.competition = competition;
        resultFilter.competition = competition;
    }
    if (seasonId) {
        resultFilter.seasonId = seasonId;
    }

    const teams = await Team.find(teamFilter).lean();
    const results = await Result.find(resultFilter).lean();
    const standings = calculateStandings(teams as never[], results as never[]);
    return NextResponse.json({ standings });
}
