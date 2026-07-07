import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface VenueDocument extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    address?: string;
    capacity?: number;
    createdAt: Date;
    updatedAt: Date;
}

const venueSchema = new Schema<VenueDocument>(
    {
        name: { type: String, required: true, unique: true },
        address: { type: String },
        capacity: { type: Number },
    },
    { timestamps: true },
);

export const Venue: Model<VenueDocument> = mongoose.models.Venue || mongoose.model<VenueDocument>("Venue", venueSchema);
