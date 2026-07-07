import { NextResponse } from "next/server";
import { getTokenFromRequest, verifyToken } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { Team } from "@/models/team";
import type { NextRequest } from "next/server";

export async function GET() {
    await connectToDatabase();
    const teams = await Team.find({ active: true }).lean();
    return NextResponse.json({ teams });
}

export async function POST(request: NextRequest) {
    try {
        const token = getTokenFromRequest(request);
        if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        const user = verifyToken(token);
        if (user.role !== "admin") return NextResponse.json({ message: "Forbidden" }, { status: 403 });

        const body = await request.json();
        await connectToDatabase();
        const team = await Team.create({ ...body, active: body.active ?? true });
        return NextResponse.json({ team });
    } catch (error) {
        return NextResponse.json({ message: "Unable to create team", error: String(error) }, { status: 500 });
    }
}
