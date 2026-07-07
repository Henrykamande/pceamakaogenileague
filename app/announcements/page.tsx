import { Card, CardContent } from "@/components/ui/card";
import { connectToDatabase } from "@/lib/db";
import { Announcement } from "@/models/announcement";

export default async function AnnouncementsPage() {
    await connectToDatabase();
    const announcements = await Announcement.find({ published: true }).sort({ createdAt: -1 }).lean();

    return (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="mb-8">
                <h1 className="text-3xl font-semibold">Announcements</h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">Follow updates, scheduling changes, and league news.</p>
            </div>
            <div className="grid gap-4">
                {announcements.map((item) => (
                    <Card key={item._id.toString()}>
                        <CardContent className="py-6">
                            <p className="text-lg font-semibold">{item.title}</p>
                            <p className="mt-2 text-slate-600 dark:text-slate-400">{item.body}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
