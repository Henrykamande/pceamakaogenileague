'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

type TeamOption = {
  _id: string;
  name: string;
  competition: 'Men' | 'Ladies';
};

type FixtureOption = {
  _id: string;
  competition: 'Men' | 'Ladies';
  homeTeam: string;
  awayTeam: string;
  kickoff: string;
  venue?: string;
  status: string;
  round?: number;
};

export function FixtureManager() {
  const [teams, setTeams] = useState<TeamOption[]>([]);
  const [fixtures, setFixtures] = useState<FixtureOption[]>([]);
  const [competition, setCompetition] = useState<'Men' | 'Ladies'>('Men');
  const [homeTeam, setHomeTeam] = useState('');
  const [awayTeam, setAwayTeam] = useState('');
  const [kickoff, setKickoff] = useState('');
  const [venue, setVenue] = useState('');
  const [status, setStatus] = useState('Upcoming');
  const [round, setRound] = useState('1');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const venues = [
    'P.C.E.A Amani',
    'P.C.E.A KC',
    'P.C.E.A Makongeni',
    'P.C.E.A Mwana Wikio',
    'P.C.E.A Mwangaza',
    'P.C.E.A Nanga',
  ];

  async function loadData() {
    try {
      const [teamsResponse, fixturesResponse] = await Promise.all([fetch('/api/teams'), fetch('/api/fixtures')]);
      const teamsData = await teamsResponse.json();
      const fixturesData = await fixturesResponse.json();
      setTeams(teamsData.teams || []);
      setFixtures(fixturesData.fixtures || []);
    } catch {
      toast.error('Unable to load fixtures');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!homeTeam || !awayTeam || homeTeam === awayTeam) {
      toast.error('Choose two different teams');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/fixtures', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          competition,
          homeTeam,
          awayTeam,
          kickoff: new Date(kickoff || new Date()).toISOString(),
          venue,
          status,
          round: Number(round),
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to save fixture');

      toast.success('Fixture saved');
      setHomeTeam('');
      setAwayTeam('');
      setVenue('');
      setStatus('Upcoming');
      setRound('1');
      setKickoff('');
      await loadData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to save fixture');
    } finally {
      setIsSubmitting(false);
    }
  }

  const visibleTeams = teams.filter((team) => team.competition === competition);

  function getTeamName(teamId: string): string {
    return teams.find((team) => team._id === teamId)?.name || teamId;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Manage fixtures</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-1 text-sm font-medium">
              <span>Competition</span>
              <select value={competition} onChange={(event) => setCompetition(event.target.value as 'Men' | 'Ladies')} className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none dark:border-slate-700 dark:bg-slate-950">
                <option value="Men">Men</option>
                <option value="Ladies">Ladies</option>
              </select>
            </label>
            <label className="space-y-1 text-sm font-medium">
              <span>Round</span>
              <Input type="number" min="1" value={round} onChange={(event) => setRound(event.target.value)} />
            </label>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-1 text-sm font-medium">
              <span>Match date</span>
              <Input type="date" value={kickoff.split('T')[0] || ''} onChange={(event) => {
                const time = kickoff.split('T')[1] || '14:00';
                setKickoff(`${event.target.value}T${time}`);
              }} />
            </label>
            <label className="space-y-1 text-sm font-medium">
              <span>Kickoff time</span>
              <Input type="time" value={kickoff.split('T')[1] || '14:00'} onChange={(event) => {
                const date = kickoff.split('T')[0] || new Date().toISOString().slice(0, 10);
                setKickoff(`${date}T${event.target.value}`);
              }} />
            </label>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-1 text-sm font-medium">
              <span>Home team</span>
              <select value={homeTeam} onChange={(event) => setHomeTeam(event.target.value)} className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none dark:border-slate-700 dark:bg-slate-950" required>
                <option value="">Select home team</option>
                {visibleTeams.map((team) => <option key={team._id} value={team._id}>{team.name}</option>)}
              </select>
            </label>
            <label className="space-y-1 text-sm font-medium">
              <span>Away team</span>
              <select value={awayTeam} onChange={(event) => setAwayTeam(event.target.value)} className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none dark:border-slate-700 dark:bg-slate-950" required>
                <option value="">Select away team</option>
                {visibleTeams.map((team) => <option key={team._id} value={team._id}>{team.name}</option>)}
              </select>
            </label>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-1 text-sm font-medium">
              <span>Field/Venue</span>
              <select value={venue} onChange={(event) => setVenue(event.target.value)} className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none dark:border-slate-700 dark:bg-slate-950" required>
                <option value="">Select field</option>
                {venues.map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </label>
            <label className="space-y-1 text-sm font-medium">
              <span>Status</span>
              <select value={status} onChange={(event) => setStatus(event.target.value)} className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none dark:border-slate-700 dark:bg-slate-950">
                <option value="Upcoming">Upcoming</option>
                <option value="Live">Live</option>
                <option value="Completed">Completed</option>
                <option value="Postponed">Postponed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </label>
          </div>
          <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? 'Saving fixture...' : 'Create fixture'}</Button>
        </form>

        <div className="space-y-2">
          <p className="text-sm font-semibold">Recent fixtures</p>
          {isLoading ? <p className="text-sm text-slate-500">Loading fixtures...</p> : fixtures.slice(0, 6).map((fixture) => (
            <div key={fixture._id} className="rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-800">
              <p className="font-medium">{fixture.competition} • {getTeamName(fixture.homeTeam)} vs {getTeamName(fixture.awayTeam)}</p>
              <p className="text-slate-500">{fixture.kickoff ? new Date(fixture.kickoff).toLocaleString() : 'TBC'} • {fixture.status}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
