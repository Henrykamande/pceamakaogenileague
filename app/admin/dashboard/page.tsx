import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarDays, ExternalLink, Goal, LayoutDashboard, Megaphone, Users } from "lucide-react";
import { AdminWorkspace } from "@/components/admin/admin-workspace";
import { LogoutButton } from "@/components/admin/logout-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { connectToDatabase } from "@/lib/db";
import { getAuthenticatedUser } from "@/lib/auth";
import { Fixture } from "@/models/fixture";
import { Result } from "@/models/result";
import { Team } from "@/models/team";
import { Announcement } from "@/models/announcement";

export default async function AdminDashboardPage() {
    const user = await getAuthenticatedUser();
    if (!user || user.role !== "admin") redirect("/admin/login");

    await connectToDatabase();
    const [teams, fixtures, results, announcements] = await Promise.all([
        Team.countDocuments({ active: true }),
        Fixture.countDocuments(),
        Result.countDocuments(),
        Announcement.countDocuments({ published: true }),
    ]);

    const stats = [
        { label: "Active teams", value: teams, icon: Users },
        { label: "Fixtures", value: fixtures, icon: CalendarDays },
        { label: "Results", value: results, icon: Goal },
        { label: "Announcements", value: announcements, icon: Megaphone },
    ];

    return (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            {/* Header bar */}
            <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 md:flex-row md:items-center md:justify-between">
                <div>
                    <Badge className="inline-flex items-center gap-1.5">
                        <LayoutDashboard className="h-3.5 w-3.5" /> Admin panel
                    </Badge>
                    <h1 className="mt-3 font-display text-3xl font-bold uppercase tracking-tight">Welcome back, {user.name}</h1>
                    <p className="mt-1 text-slate-600 dark:text-slate-400">Coordinate the church football league from one dashboard.</p>
                </div>
                <div className="flex flex-shrink-0 items-center gap-3">
                    <Button asChild variant="outline">
                        <Link href="/">
                            <ExternalLink className="mr-2 h-4 w-4" /> View site
                        </Link>
                    </Button>
                    <LogoutButton />
                </div>
            </div>

            {/* Stat cards */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => (
                    <Card key={stat.label} className="card-lift">
                        <CardContent className="flex items-center gap-4 py-5">
                            <div className="rounded-full bg-indigo-100 p-3 text-brand dark:bg-indigo-950/50 dark:text-accent">
                                <stat.icon className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">{stat.label}</p>
                                <p className="font-display text-2xl font-bold">{stat.value}</p>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Management workspace */}
            <div className="mt-8">
                <AdminWorkspace />
            </div>
        </div>
    );
}
