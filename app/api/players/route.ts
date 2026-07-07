import { NextResponse } from "next/server";
import { getTokenFromRequest, verifyToken } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { playerCreateSchema } from "@/lib/validation";
import { Player } from "@/models/player";
import { Season } from "@/models/season";
import type { NextRequest } from "next/server";

export async function GET() {
    await connectToDatabase();
    const players = await Player.find({ active: true }).sort({ goals: -1, name: 1 }).lean();
    return NextResponse.json({ players });
}

export async function POST(request: NextRequest) {
    try {
        const token = getTokenFromRequest(request);
        if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        const user = verifyToken(token);
        if (user.role !== "admin") return NextResponse.json({ message: "Forbidden" }, { status: 403 });

        const parsed = playerCreateSchema.safeParse(await request.json());
        if (!parsed.success) {
            return NextResponse.json({ message: "Invalid scorer data", errors: parsed.error.flatten() }, { status: 400 });
        }

        await connectToDatabase();

        let seasonId = parsed.data.seasonId;
        if (!seasonId) {
            const activeSeason = await Season.findOne({ active: true }).lean();
            seasonId = activeSeason?._id.toString();
        }

        const { photo, ...rest } = parsed.data;
        const player = await Player.create({ ...rest, photo: photo || undefined, seasonId });
        return NextResponse.json({ player });
    } catch (error) {
        return NextResponse.json({ message: "Unable to save scorer", error: String(error) }, { status: 500 });
    }
}
