import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface UserDocument extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    email: string;
    passwordHash: string;
    role: "admin" | "public";
    createdAt: Date;
    updatedAt: Date;
}

const userSchema = new Schema<UserDocument>(
    {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true, lowercase: true },
        passwordHash: { type: String, required: true },
        role: { type: String, enum: ["admin", "public"], default: "public" },
    },
    { timestamps: true },
);

export const User: Model<UserDocument> = mongoose.models.User || mongoose.model<UserDocument>("User", userSchema);
