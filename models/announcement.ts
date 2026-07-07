import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface AnnouncementDocument extends Document {
    _id: mongoose.Types.ObjectId;
    title: string;
    body: string;
    published: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const announcementSchema = new Schema<AnnouncementDocument>(
    {
        title: { type: String, required: true },
        body: { type: String, required: true },
        published: { type: Boolean, default: true },
    },
    { timestamps: true },
);

export const Announcement: Model<AnnouncementDocument> = mongoose.models.Announcement || mongoose.model<AnnouncementDocument>("Announcement", announcementSchema);
