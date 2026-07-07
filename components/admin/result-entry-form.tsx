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

type SeasonOption = {
  _id: string;
  name: string;
};

export function ResultEntryForm() {
  const [teams, setTeams] = useState<TeamOption[]>([]);
  const [season, setSeason] = useState<SeasonOption | null>(null);
  const [competition, setCompetition] = useState<'Men' | 'Ladies'>('Men');
  const [homeTeam, setHomeTeam] = useState('');
  const [awayTeam, setAwayTeam] = useState('');
  const [homeGoals, setHomeGoals] = useState('0');
  const [awayGoals, setAwayGoals] = useState('0');
  const [matchDate, setMatchDate] = useState(new Date().toISOString().slice(0, 10));
  const [venue, setVenue] = useState('');
  const [referee, setReferee] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [teamsResponse, seasonsResponse] = await Promise.all([
          fetch('/api/teams'),
          fetch('/api/seasons'),
        ]);

        const teamsData = await teamsResponse.json();
        const seasonsData = await seasonsResponse.json();

        setTeams(teamsData.teams || []);
        setSeason(seasonsData.season || null);
      } catch (error) {
        toast.error('Unable to load teams and season data');
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!season) {
      toast.error('No active season is available');
      return;
    }

    if (!homeTeam || !awayTeam || homeTeam === awayTeam) {
      toast.error('Choose two different teams');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          seasonId: season._id,
          competition,
          homeTeam,
          awayTeam,
          homeGoals: Number(homeGoals),
          awayGoals: Number(awayGoals),
          venue,
          matchDate: new Date(matchDate).toISOString(),
          referee,
          notes,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to save result');
      }

      toast.success('Result posted successfully');
      setHomeTeam('');
      setAwayTeam('');
      setHomeGoals('0');
      setAwayGoals('0');
      setVenue('');
      setReferee('');
      setNotes('');
      setMatchDate(new Date().toISOString().slice(0, 10));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to save result');
    } finally {
      setIsSubmitting(false);
    }
  }

  const visibleTeams = teams.filter((team) => team.competition === competition);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Post a result</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-sm text-slate-500">Loading teams...</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-1 text-sm font-medium">
                <span>Competition</span>
                <select
                  value={competition}
                  onChange={(event) => setCompetition(event.target.value as 'Men' | 'Ladies')}
                  className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="Men">Men</option>
                  <option value="Ladies">Ladies</option>
                </select>
              </label>

              <label className="space-y-1 text-sm font-medium">
                <span>Match date</span>
                <Input type="date" value={matchDate} onChange={(event) => setMatchDate(event.target.value)} />
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-1 text-sm font-medium">
                <span>Home team</span>
                <select
                  value={homeTeam}
                  onChange={(event) => setHomeTeam(event.target.value)}
                  className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none dark:border-slate-700 dark:bg-slate-950"
                  required
                >
                  <option value="">Select home team</option>
                  {visibleTeams.map((team) => (
                    <option key={team._id} value={team._id}>
                      {team.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 text-sm font-medium">
                <span>Away team</span>
                <select
                  value={awayTeam}
                  onChange={(event) => setAwayTeam(event.target.value)}
                  className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none dark:border-slate-700 dark:bg-slate-950"
                  required
                >
                  <option value="">Select away team</option>
                  {visibleTeams.map((team) => (
                    <option key={team._id} value={team._id}>
                      {team.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-1 text-sm font-medium">
                <span>Home goals</span>
                <Input type="number" min="0" value={homeGoals} onChange={(event) => setHomeGoals(event.target.value)} required />
              </label>
              <label className="space-y-1 text-sm font-medium">
                <span>Away goals</span>
                <Input type="number" min="0" value={awayGoals} onChange={(event) => setAwayGoals(event.target.value)} required />
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-1 text-sm font-medium">
                <span>Venue</span>
                <Input value={venue} onChange={(event) => setVenue(event.target.value)} placeholder="Venue" />
              </label>
              <label className="space-y-1 text-sm font-medium">
                <span>Referee</span>
                <Input value={referee} onChange={(event) => setReferee(event.target.value)} placeholder="Optional" />
              </label>
            </div>

            <label className="space-y-1 text-sm font-medium">
              <span>Match notes</span>
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                className="min-h-24 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none dark:border-slate-700 dark:bg-slate-950"
                placeholder="Optional match notes"
              />
            </label>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Posting result...' : 'Post result'}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
