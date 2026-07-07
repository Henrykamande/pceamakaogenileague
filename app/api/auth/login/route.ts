import { NextResponse } from "next/server";
import { comparePassword, signToken } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { User } from "@/models/user";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { email, password } = body;

        await connectToDatabase();
        const user = await User.findOne({ email });

        if (!user || !(await comparePassword(password, user.passwordHash))) {
            return NextResponse.json({ message: "Invalid credentials" }, { status: 401 });
        }

        const token = signToken({ id: user._id.toString(), name: user.name, email: user.email, role: user.role });
        const response = NextResponse.json({ ok: true, user: { id: user._id.toString(), name: user.name, email: user.email, role: user.role } });
        response.cookies.set("auth-token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 60 * 60 * 24 * 7,
        });

        return response;
    } catch (error) {
        return NextResponse.json({ message: "Login failed", error: String(error) }, { status: 500 });
    }
}
