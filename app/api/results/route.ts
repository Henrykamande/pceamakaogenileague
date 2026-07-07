import { NextResponse } from "next/server";
import { getTokenFromRequest, verifyToken } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { resultCreateSchema } from "@/lib/validation";
import { Fixture } from "@/models/fixture";
import { Result } from "@/models/result";
import type { NextRequest } from "next/server";

export async function GET() {
    await connectToDatabase();
    const results = await Result.find().sort({ matchDate: -1 }).lean();
    return NextResponse.json({ results });
}

export async function POST(request: NextRequest) {
    try {
        const token = getTokenFromRequest(request);
        if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        const user = verifyToken(token);
        if (user.role !== "admin") return NextResponse.json({ message: "Forbidden" }, { status: 403 });

        const parsed = resultCreateSchema.safeParse(await request.json());
        if (!parsed.success) {
            return NextResponse.json({ message: "Invalid result data", errors: parsed.error.flatten() }, { status: 400 });
        }

        await connectToDatabase();
        const result = await Result.create(parsed.data);

        if (parsed.data.fixtureId) {
            await Fixture.findByIdAndUpdate(parsed.data.fixtureId, { status: "Completed" });
        }

        return NextResponse.json({ result });
    } catch (error) {
        return NextResponse.json({ message: "Unable to save result", error: String(error) }, { status: 500 });
    }
}
