import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface FixtureDocument extends Document {
    _id: mongoose.Types.ObjectId;
    seasonId: mongoose.Types.ObjectId;
    competition: "Men" | "Ladies";
    homeTeam: mongoose.Types.ObjectId;
    awayTeam: mongoose.Types.ObjectId;
    venue?: string;
    kickoff: Date;
    status: "Upcoming" | "Live" | "Completed" | "Postponed" | "Cancelled";
    round: number;
    createdAt: Date;
    updatedAt: Date;
}

const fixtureSchema = new Schema<FixtureDocument>(
    {
        seasonId: { type: Schema.Types.ObjectId, ref: "Season", required: true },
        competition: { type: String, enum: ["Men", "Ladies"], required: true },
        homeTeam: { type: Schema.Types.ObjectId, ref: "Team", required: true },
        awayTeam: { type: Schema.Types.ObjectId, ref: "Team", required: true },
        venue: { type: String },
        kickoff: { type: Date, required: true },
        status: { type: String, enum: ["Upcoming", "Live", "Completed", "Postponed", "Cancelled"], default: "Upcoming" },
        round: { type: Number, default: 1 },
    },
    { timestamps: true },
);

export const Fixture: Model<FixtureDocument> = mongoose.models.Fixture || mongoose.model<FixtureDocument>("Fixture", fixtureSchema);
