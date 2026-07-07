import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ResultDocument extends Document {
    _id: mongoose.Types.ObjectId;
    fixtureId: mongoose.Types.ObjectId;
    seasonId: mongoose.Types.ObjectId;
    competition: "Men" | "Ladies";
    homeTeam: mongoose.Types.ObjectId;
    awayTeam: mongoose.Types.ObjectId;
    homeGoals: number;
    awayGoals: number;
    venue?: string;
    matchDate: Date;
    referee?: string;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}

const resultSchema = new Schema<ResultDocument>(
    {
        fixtureId: { type: Schema.Types.ObjectId, ref: "Fixture" },
        seasonId: { type: Schema.Types.ObjectId, ref: "Season", required: true },
        competition: { type: String, enum: ["Men", "Ladies"], required: true },
        homeTeam: { type: Schema.Types.ObjectId, ref: "Team", required: true },
        awayTeam: { type: Schema.Types.ObjectId, ref: "Team", required: true },
        homeGoals: { type: Number, required: true, min: 0 },
        awayGoals: { type: Number, required: true, min: 0 },
        venue: { type: String },
        matchDate: { type: Date, required: true },
        referee: { type: String },
        notes: { type: String },
    },
    { timestamps: true },
);

export const Result: Model<ResultDocument> = mongoose.models.Result || mongoose.model<ResultDocument>("Result", resultSchema);
