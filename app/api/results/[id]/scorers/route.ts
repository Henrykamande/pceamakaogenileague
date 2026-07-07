import { NextResponse } from "next/server";
import { getTokenFromRequest, verifyToken } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { matchScorersSchema } from "@/lib/validation";
import { Player } from "@/models/player";
import { Result } from "@/models/result";
import type { NextRequest } from "next/server";

// Attribute goals to players for a given match. Increments each player's season
// tally atomically ($inc), so the top-scorer ranking updates automatically.
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const token = getTokenFromRequest(request);
        if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        const user = verifyToken(token);
        if (user.role !== "admin") return NextResponse.json({ message: "Forbidden" }, { status: 403 });

        const { id } = await params;
        const parsed = matchScorersSchema.safeParse(await request.json());
        if (!parsed.success) {
            return NextResponse.json({ message: "Invalid scorers data", errors: parsed.error.flatten() }, { status: 400 });
        }

        await connectToDatabase();

        const match = await Result.findById(id).lean();
        if (!match) return NextResponse.json({ message: "Match not found" }, { status: 404 });

        await Promise.all(
            parsed.data.scorers.map((scorer) =>
                Player.updateOne({ _id: scorer.player }, { $inc: { goals: scorer.goals } }),
            ),
        );

        return NextResponse.json({ ok: true });
    } catch (error) {
        return NextResponse.json({ message: "Unable to record scorers", error: String(error) }, { status: 500 });
    }
}
