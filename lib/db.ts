import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/church-football-league";

let cached = globalThis as typeof globalThis & { mongoose?: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null } };

export async function connectToDatabase() {
    if (!cached.mongoose) {
        cached.mongoose = { conn: null, promise: null };
    }

    if (cached.mongoose.conn) {
        return cached.mongoose.conn;
    }

    if (!cached.mongoose.promise) {
        cached.mongoose.promise = mongoose.connect(MONGODB_URI, {
            serverSelectionTimeoutMS: 5000,
        });
    }

    cached.mongoose.conn = await cached.mongoose.promise;
    return cached.mongoose.conn;
}
