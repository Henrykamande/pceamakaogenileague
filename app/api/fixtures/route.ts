import { NextResponse } from "next/server";
import { getTokenFromRequest, verifyToken } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { Fixture } from "@/models/fixture";
import { Season } from "@/models/season";
import type { NextRequest } from "next/server";

export async function GET() {
    await connectToDatabase();
    const fixtures = await Fixture.find().sort({ kickoff: 1 }).lean();
    return NextResponse.json({ fixtures });
}

export async function POST(request: NextRequest) {
    try {
        const token = getTokenFromRequest(request);
        if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        const user = verifyToken(token);
        if (user.role !== "admin") return NextResponse.json({ message: "Forbidden" }, { status: 403 });

        const body = await request.json();
        await connectToDatabase();

        // Fixtures must belong to a season. Use the one supplied, else the active season.
        let seasonId = body.seasonId;
        if (!seasonId) {
            const activeSeason = await Season.findOne({ active: true }).lean();
            if (!activeSeason) {
                return NextResponse.json(
                    { message: "No active season found. Create/activate a season before adding fixtures." },
                    { status: 400 },
                );
            }
            seasonId = activeSeason._id.toString();
        }

        const fixture = await Fixture.create({ ...body, seasonId });
        return NextResponse.json({ fixture });
    } catch (error) {
        return NextResponse.json({ message: "Unable to create fixture", error: String(error) }, { status: 500 });
    }
}
