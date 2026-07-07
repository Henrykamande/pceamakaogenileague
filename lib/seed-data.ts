import { connectToDatabase } from "@/lib/db";
import { Announcement } from "@/models/announcement";
import { Competition } from "@/models/competition";
import { Player } from "@/models/player";
import { Season } from "@/models/season";
import { Team } from "@/models/team";
import { User } from "@/models/user";
import { Venue } from "@/models/venue";
import { hashPassword } from "@/lib/auth";

export async function seedDatabase() {
    await connectToDatabase();

    const season = await Season.findOneAndUpdate(
        { year: 2026 },
        { $setOnInsert: { name: "2026 Season", year: 2026, active: true } },
        { upsert: true, new: true },
    );

    await Competition.updateOne(
        { name: "Men League", seasonId: season._id },
        { $setOnInsert: { name: "Men League", type: "Men", seasonId: season._id, active: true } },
        { upsert: true },
    );

    await Competition.updateOne(
        { name: "Ladies League", seasonId: season._id },
        { $setOnInsert: { name: "Ladies League", type: "Ladies", seasonId: season._id, active: true } },
        { upsert: true },
    );

    const venues = [
        { name: "Makongeni Grounds", address: "Makongeni", capacity: 800 },
        { name: "Nanga Field", address: "Nanga", capacity: 600 },
        { name: "KC Sports Complex", address: "Kikuyu", capacity: 600 },
    ];

    for (const venue of venues) {
        await Venue.updateOne({ name: venue.name }, { $setOnInsert: venue }, { upsert: true });
    }

    const teams = [
        { name: "P.C.E.A Makongeni", shortName: "Makongeni", competition: "Men", gender: "Men", venue: "Makongeni Grounds" },
        { name: "P.C.E.A Nanga", shortName: "Nanga", competition: "Men", gender: "Men", venue: "Nanga Field" },
        { name: "P.C.E.A KC", shortName: "KC", competition: "Men", gender: "Men", venue: "KC Sports Complex" },
        { name: "P.C.E.A Mwangaza", shortName: "Mwangaza", competition: "Men", gender: "Men", venue: "Makongeni Grounds" },
        { name: "P.C.E.A Mwana Wikio", shortName: "Wikio", competition: "Men", gender: "Men", venue: "Nanga Field" },
        { name: "P.C.E.A Amani", shortName: "Amani", competition: "Men", gender: "Men", venue: "KC Sports Complex" },
        { name: "P.C.E.A Makongeni Ladies", shortName: "Makongeni Ladies", competition: "Ladies", gender: "Ladies", venue: "Makongeni Grounds" },
        { name: "P.C.E.A Nanga Ladies", shortName: "Nanga Ladies", competition: "Ladies", gender: "Ladies", venue: "Nanga Field" },
        { name: "P.C.E.A KC Ladies", shortName: "KC Ladies", competition: "Ladies", gender: "Ladies", venue: "KC Sports Complex" },
        { name: "P.C.E.A Mwangaza Ladies", shortName: "Mwangaza Ladies", competition: "Ladies", gender: "Ladies", venue: "Makongeni Grounds" },
        { name: "P.C.E.A Mwana Wikio Ladies", shortName: "Wikio Ladies", competition: "Ladies", gender: "Ladies", venue: "Nanga Field" },
        { name: "P.C.E.A Amani Ladies", shortName: "Amani Ladies", competition: "Ladies", gender: "Ladies", venue: "KC Sports Complex" },
    ];

    for (const team of teams) {
        await Team.updateOne({ name: team.name }, { $setOnInsert: team }, { upsert: true });
    }

    // Sample goalscorers so the Golden Boot section has data. Photos are left blank
    // (the UI falls back to initials avatars); admins can add photo URLs later.
    const teamDocs = await Team.find({}).lean();
    const teamIdByName = new Map(teamDocs.map((team) => [team.name, team._id]));
    const players = [
        { name: "Brian Otieno", team: "P.C.E.A Makongeni", competition: "Men", goals: 12 },
        { name: "Kevin Mwangi", team: "P.C.E.A Nanga", competition: "Men", goals: 10 },
        { name: "Dennis Kamau", team: "P.C.E.A KC", competition: "Men", goals: 9 },
        { name: "Samuel Njoroge", team: "P.C.E.A Amani", competition: "Men", goals: 7 },
        { name: "Mary Wanjiru", team: "P.C.E.A Makongeni Ladies", competition: "Ladies", goals: 11 },
        { name: "Grace Achieng", team: "P.C.E.A Nanga Ladies", competition: "Ladies", goals: 9 },
        { name: "Faith Mumbi", team: "P.C.E.A KC Ladies", competition: "Ladies", goals: 8 },
        { name: "Cynthia Adhiambo", team: "P.C.E.A Amani Ladies", competition: "Ladies", goals: 6 },
    ];

    for (const player of players) {
        const teamId = teamIdByName.get(player.team);
        if (!teamId) continue;
        await Player.updateOne(
            { name: player.name, competition: player.competition },
            { $setOnInsert: { name: player.name, team: teamId, competition: player.competition, seasonId: season._id, goals: player.goals, active: true } },
            { upsert: true },
        );
    }

    const adminPassword = await hashPassword("Admin123!");
    await User.updateOne(
        { email: "admin@churchleague.org" },
        { $setOnInsert: { name: "League Admin", email: "admin@churchleague.org", passwordHash: adminPassword, role: "admin" } },
        { upsert: true },
    );

    await User.updateOne(
        { email: "viewer@churchleague.org" },
        { $setOnInsert: { name: "Guest User", email: "viewer@churchleague.org", passwordHash: await hashPassword("Viewer123!"), role: "public" } },
        { upsert: true },
    );

    await Announcement.updateOne(
        { title: "Season 2026 Launch" },
        { $setOnInsert: { title: "Season 2026 Launch", body: "The new season kicks off with six clubs and an action-packed fixture calendar.", published: true } },
        { upsert: true },
    );

    return { season, teams };
}
