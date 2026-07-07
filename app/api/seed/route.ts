import { NextResponse } from "next/server";
import { seedDatabase } from "@/lib/seed-data";

export async function GET() {
    try {
        const result = await seedDatabase();
        return NextResponse.json({ ok: true, result });
    } catch (error) {
        return NextResponse.json({ message: "Seeding failed", error: String(error) }, { status: 500 });
    }
}
