import { NextResponse } from "next/server";
import { getTokenFromRequest, verifyToken } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { playerUpdateSchema } from "@/lib/validation";
import { Player } from "@/models/player";
import type { NextRequest } from "next/server";

function requireAdminToken(request: NextRequest) {
    const token = getTokenFromRequest(request);
    if (!token) return { error: NextResponse.json({ message: "Unauthorized" }, { status: 401 }) };
    const user = verifyToken(token);
    if (user.role !== "admin") return { error: NextResponse.json({ message: "Forbidden" }, { status: 403 }) };
    return { user };
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const auth = requireAdminToken(request);
        if (auth.error) return auth.error;

        const { id } = await params;
        const parsed = playerUpdateSchema.safeParse(await request.json());
        if (!parsed.success) {
            return NextResponse.json({ message: "Invalid scorer data", errors: parsed.error.flatten() }, { status: 400 });
        }

        await connectToDatabase();
        const updated = await Player.findByIdAndUpdate(id, parsed.data, { new: true });
        if (!updated) return NextResponse.json({ message: "Scorer not found" }, { status: 404 });

        return NextResponse.json({ player: updated });
    } catch (error) {
        return NextResponse.json({ message: "Unable to update scorer", error: String(error) }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const auth = requireAdminToken(request);
        if (auth.error) return auth.error;

        const { id } = await params;
        await connectToDatabase();
        const deleted = await Player.findByIdAndDelete(id);
        if (!deleted) return NextResponse.json({ message: "Scorer not found" }, { status: 404 });

        return NextResponse.json({ ok: true });
    } catch (error) {
        return NextResponse.json({ message: "Unable to delete scorer", error: String(error) }, { status: 500 });
    }
}
