import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface TeamDocument extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    shortName: string;
    logo?: string;
    competition: "Men" | "Ladies";
    gender: "Men" | "Ladies";
    venue?: string;
    active: boolean;
    founded?: number;
    description?: string;
    createdAt: Date;
    updatedAt: Date;
}

const teamSchema = new Schema<TeamDocument>(
    {
        name: { type: String, required: true, unique: true },
        shortName: { type: String, required: true, unique: true },
        logo: { type: String },
        competition: { type: String, enum: ["Men", "Ladies"], required: true },
        gender: { type: String, enum: ["Men", "Ladies"], required: true },
        venue: { type: String },
        active: { type: Boolean, default: true },
        founded: { type: Number },
        description: { type: String },
    },
    { timestamps: true },
);

export const Team: Model<TeamDocument> = mongoose.models.Team || mongoose.model<TeamDocument>("Team", teamSchema);
