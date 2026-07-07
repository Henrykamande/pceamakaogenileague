import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface SeasonDocument extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    year: number;
    active: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const seasonSchema = new Schema<SeasonDocument>(
    {
        name: { type: String, required: true },
        year: { type: Number, required: true, unique: true },
        active: { type: Boolean, default: true },
    },
    { timestamps: true },
);

export const Season: Model<SeasonDocument> = mongoose.models.Season || mongoose.model<SeasonDocument>("Season", seasonSchema);
