import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET && process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET environment variable must be set in production");
}

const SIGNING_SECRET = JWT_SECRET || "church-league-dev-secret";

export type AuthUser = {
    id: string;
    name: string;
    email: string;
    role: "admin" | "public";
};

export async function hashPassword(password: string) {
    return bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string) {
    return bcrypt.compare(password, hash);
}

export function signToken(payload: AuthUser) {
    return jwt.sign(payload, SIGNING_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string) {
    return jwt.verify(token, SIGNING_SECRET) as AuthUser;
}

export async function getAuthenticatedUser() {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth-token")?.value;
    if (!token) return null;

    try {
        return verifyToken(token);
    } catch {
        return null;
    }
}

export function getTokenFromRequest(request: NextRequest) {
    const token = request.cookies.get("auth-token")?.value;
    return token || null;
}

export function requireAdmin(user: AuthUser | null) {
    if (!user || user.role !== "admin") {
        throw new Error("Unauthorized");
    }
    return user;
}
