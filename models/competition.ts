import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface CompetitionDocument extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    type: "Men" | "Ladies";
    seasonId: mongoose.Types.ObjectId;
    active: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const competitionSchema = new Schema<CompetitionDocument>(
    {
        name: { type: String, required: true },
        type: { type: String, enum: ["Men", "Ladies"], required: true },
        seasonId: { type: Schema.Types.ObjectId, ref: "Season", required: true },
        active: { type: Boolean, default: true },
    },
    { timestamps: true },
);

export const Competition: Model<CompetitionDocument> = mongoose.models.Competition || mongoose.model<CompetitionDocument>("Competition", competitionSchema);
