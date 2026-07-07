import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface PlayerDocument extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    photo?: string;
    team: mongoose.Types.ObjectId;
    competition: "Men" | "Ladies";
    seasonId?: mongoose.Types.ObjectId;
    goals: number;
    active: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const playerSchema = new Schema<PlayerDocument>(
    {
        name: { type: String, required: true },
        photo: { type: String },
        team: { type: Schema.Types.ObjectId, ref: "Team", required: true },
        competition: { type: String, enum: ["Men", "Ladies"], required: true },
        seasonId: { type: Schema.Types.ObjectId, ref: "Season" },
        goals: { type: Number, default: 0, min: 0 },
        active: { type: Boolean, default: true },
    },
    { timestamps: true },
);

export const Player: Model<PlayerDocument> = mongoose.models.Player || mongoose.model<PlayerDocument>("Player", playerSchema);
