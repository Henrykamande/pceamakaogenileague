import { NextResponse } from "next/server";
import { getTokenFromRequest, verifyToken } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { Announcement } from "@/models/announcement";
import type { NextRequest } from "next/server";

export async function GET() {
    await connectToDatabase();
    const announcements = await Announcement.find({ published: true }).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ announcements });
}

export async function POST(request: NextRequest) {
    try {
        const token = getTokenFromRequest(request);
        if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        const user = verifyToken(token);
        if (user.role !== "admin") return NextResponse.json({ message: "Forbidden" }, { status: 403 });

        const body = await request.json();
        await connectToDatabase();
        const announcement = await Announcement.create(body);
        return NextResponse.json({ announcement });
    } catch (error) {
        return NextResponse.json({ message: "Unable to create announcement", error: String(error) }, { status: 500 });
    }
}
