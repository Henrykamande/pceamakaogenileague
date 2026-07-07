import Link from "next/link";
import { CalendarDays, Goal, Sparkles, Trophy, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MatchCard } from "@/components/league/match-card";
import { StandingsTable } from "@/components/league/standings-table";
import { TopScorers, type TopScorer } from "@/components/league/top-scorers";
import { connectToDatabase } from "@/lib/db";
import { calculateStandings } from "@/lib/league";
import { Announcement } from "@/models/announcement";
import { Fixture } from "@/models/fixture";
import { Player } from "@/models/player";
import { Result } from "@/models/result";
import { Team } from "@/models/team";
import { Season } from "@/models/season";

export default async function Home() {
  await connectToDatabase();
  const season = await Season.findOne({ active: true }).lean();
  const teams = await Team.find({ active: true }).lean();
  const fixtures = await Fixture.find().sort({ kickoff: 1 }).limit(5).lean();
  const results = await Result.find().sort({ matchDate: -1 }).limit(5).lean();
  const announcements = await Announcement.find({ published: true }).sort({ createdAt: -1 }).limit(3).lean();
  const menTeams = teams.filter((team) => team.competition === "Men");
  const ladiesTeams = teams.filter((team) => team.competition === "Ladies");
  const menStandings = calculateStandings(menTeams as never[], results.filter((result) => result.competition === "Men") as never[]);
  const ladiesStandings = calculateStandings(ladiesTeams as never[], results.filter((result) => result.competition === "Ladies") as never[]);

  const players = await Player.find({ active: true }).sort({ goals: -1 }).lean();
  const toScorer = (player: (typeof players)[number]): TopScorer => {
    const team = teams.find((item) => item._id.toString() === player.team?.toString());
    return {
      id: player._id.toString(),
      name: player.name,
      photo: player.photo,
      goals: player.goals,
      teamName: team?.name || "Unknown team",
      teamShortName: team?.shortName,
      teamLogo: team?.logo,
    };
  };
  const menScorers = players.filter((player) => player.competition === "Men").slice(0, 4).map(toScorer);
  const ladiesScorers = players.filter((player) => player.competition === "Ladies").slice(0, 4).map(toScorer);

  const stats = [
    { label: "Total teams", value: teams.length.toString(), icon: Users },
    { label: "Fixtures played", value: results.length.toString(), icon: CalendarDays },
    { label: "Upcoming fixtures", value: fixtures.filter((fixture) => fixture.status === "Upcoming").length.toString(), icon: Sparkles },
    { label: "Total goals", value: results.reduce((sum, result) => sum + result.homeGoals + result.awayGoals, 0).toString(), icon: Goal },
  ];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
      <section className="overflow-hidden rounded-3xl bg-[radial-gradient(circle_at_top_left,_rgba(244,180,0,0.18),_transparent_35%),radial-gradient(circle_at_bottom_right,_rgba(228,0,43,0.22),_transparent_40%),linear-gradient(135deg,_#1e1e7a_0%,_#16165e_40%,_#0d0d33_75%,_#050514_100%)] p-8 text-white shadow-[0_20px_60px_-20px_rgba(30,30,122,0.65)]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <Badge className="border border-amber-300/40 bg-amber-400/20 text-amber-50">{season?.name || "Season 2026"}</Badge>
            <h1 className="mt-4 font-display text-4xl font-bold uppercase tracking-tight sm:text-5xl">P.C.E.A Makongeni Parish Youth Football League.</h1>
            <p className="mt-4 max-w-xl text-lg text-indigo-100">
              Manage fixtures, results, standings, and announcements from one responsive platform built for administrators and supporters.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">

              <Button asChild variant="outline" className="border-white/30 text-white hover:bg-white/10">
                <Link href="/fixtures">View fixtures</Link>
              </Button>
            </div>
          </div>
          <div className="rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur">
            <div className="flex items-center gap-2 text-amber-100"><Trophy className="h-5 w-5" /> League focus</div>
            <div className="mt-4 text-3xl font-semibold">6 Churches • Men & Ladies</div>
            <p className="mt-2 text-sm text-indigo-100">Double round-robin format, live standings, and clean matchday reporting.</p>
          </div>
        </div>

        <blockquote className="mt-8 border-t border-white/15 pt-6 sm:border-l-4 sm:border-t-0 sm:border-amber-400 sm:pl-5 sm:pt-0">
          <p className="max-w-3xl text-sm italic leading-relaxed text-indigo-50 sm:text-base">
            &ldquo;Do you not know that in a race all the runners run, but only one gets the prize? Run in such a way as to get the prize. Everyone who competes in the games goes into strict training&hellip;&rdquo;
          </p>
          <footer className="mt-3 font-display text-xs font-semibold uppercase tracking-widest text-amber-200">1 Corinthians 9:24&ndash;25</footer>
        </blockquote>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="flex items-center gap-4 py-5">
              <div className="rounded-full bg-red-100 p-3 text-red dark:bg-red-950/50 dark:text-red-400">
                <stat.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-slate-500">{stat.label}</p>
                <p className="text-2xl font-semibold">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle className="border-l-4 border-red pl-3 font-display uppercase tracking-tight">Recent results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {results.length ? results.map((result) => {
              const home = teams.find((team) => team._id.toString() === result.homeTeam.toString());
              const away = teams.find((team) => team._id.toString() === result.awayTeam.toString());
              return (
                <MatchCard
                  key={result._id.toString()}
                  competition={result.competition}
                  home={{ name: home?.name || "Home", shortName: home?.shortName, logo: home?.logo }}
                  away={{ name: away?.name || "Away", shortName: away?.shortName, logo: away?.logo }}
                  homeGoals={result.homeGoals}
                  awayGoals={result.awayGoals}
                  status="Completed"
                  dateLabel={new Date(result.matchDate).toLocaleDateString()}
                  venue={result.venue}
                />
              );
            }) : <p className="text-sm text-slate-500">No results recorded yet.</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="border-l-4 border-red pl-3 font-display uppercase tracking-tight">Upcoming fixtures</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {fixtures.filter((fixture) => fixture.status === "Upcoming").length ? fixtures.filter((fixture) => fixture.status === "Upcoming").map((fixture) => {
              const home = teams.find((team) => team._id.toString() === fixture.homeTeam.toString());
              const away = teams.find((team) => team._id.toString() === fixture.awayTeam.toString());
              return (
                <MatchCard
                  key={fixture._id.toString()}
                  competition={fixture.competition}
                  home={{ name: home?.name || "Home", shortName: home?.shortName, logo: home?.logo }}
                  away={{ name: away?.name || "Away", shortName: away?.shortName, logo: away?.logo }}
                  status={fixture.status}
                  centerLabel={new Date(fixture.kickoff).toLocaleDateString([], { day: "numeric", month: "short" })}
                  dateLabel={new Date(fixture.kickoff).toLocaleString([], { weekday: "short", hour: "2-digit", minute: "2-digit" })}
                  venue={fixture.venue}
                />
              );
            }) : <p className="text-sm text-slate-500">No upcoming fixtures scheduled.</p>}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="border-l-4 border-red pl-3 font-display uppercase tracking-tight">Men league table</CardTitle>
            <Link href="/tables/men" className="text-sm font-medium text-red hover:underline">Full table →</Link>
          </CardHeader>
          <CardContent className="px-0 pb-0">
            <StandingsTable standings={menStandings.slice(0, 5)} teams={menTeams as never[]} relegationSpots={0} compact />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="border-l-4 border-red pl-3 font-display uppercase tracking-tight">Latest announcements</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {announcements.length ? announcements.map((item) => (
              <div key={item._id.toString()} className="rounded-lg border border-slate-200 border-l-4 border-l-red p-4 dark:border-slate-800">
                <p className="font-semibold">{item.title}</p>
                <p className="mt-1 text-sm text-slate-500">{item.body}</p>
              </div>
            )) : <p className="text-sm text-slate-500">No announcements yet.</p>}
          </CardContent>
        </Card>
      </section>

      <section>
        <div className="mb-4">
          <p className="font-display text-sm font-semibold uppercase tracking-wider text-gold">Top scorers</p>
          <h2 className="font-display text-2xl font-bold uppercase tracking-tight">The Golden Boot race</h2>
        </div>
        <div className="grid gap-6 xl:grid-cols-2">
          <TopScorers title="Men" scorers={menScorers} />
          <TopScorers title="Ladies" scorers={ladiesScorers} />
        </div>
      </section>
    </div>
  );
}
