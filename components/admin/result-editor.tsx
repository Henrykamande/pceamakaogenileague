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

type ResultOption = {
  _id: string;
  competition: 'Men' | 'Ladies';
  homeTeam: string;
  awayTeam: string;
  homeGoals: number;
  awayGoals: number;
  matchDate: string;
  venue?: string;
  referee?: string;
  notes?: string;
};

export function ResultEditor() {
  const [teams, setTeams] = useState<TeamOption[]>([]);
  const [results, setResults] = useState<ResultOption[]>([]);
  const [selectedResultId, setSelectedResultId] = useState('');
  const [competition, setCompetition] = useState<'Men' | 'Ladies'>('Men');
  const [homeTeam, setHomeTeam] = useState('');
  const [awayTeam, setAwayTeam] = useState('');
  const [homeGoals, setHomeGoals] = useState('0');
  const [awayGoals, setAwayGoals] = useState('0');
  const [matchDate, setMatchDate] = useState('');
  const [venue, setVenue] = useState('');
  const [referee, setReferee] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function loadData() {
    try {
      const [teamsResponse, resultsResponse] = await Promise.all([fetch('/api/teams'), fetch('/api/results')]);
      const teamsData = await teamsResponse.json();
      const resultsData = await resultsResponse.json();
      setTeams(teamsData.teams || []);
      setResults(resultsData.results || []);
    } catch {
      toast.error('Unable to load results');
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  function loadResult(resultId: string) {
    const result = results.find((item) => item._id === resultId);
    if (!result) return;
    setSelectedResultId(resultId);
    setCompetition(result.competition);
    setHomeTeam(result.homeTeam);
    setAwayTeam(result.awayTeam);
    setHomeGoals(String(result.homeGoals));
    setAwayGoals(String(result.awayGoals));
    setMatchDate(result.matchDate ? result.matchDate.slice(0, 10) : '');
    setVenue(result.venue || '');
    setReferee(result.referee || '');
    setNotes(result.notes || '');
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!selectedResultId) {
      toast.error('Select a result to edit');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/results/${selectedResultId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          competition,
          homeTeam,
          awayTeam,
          homeGoals: Number(homeGoals),
          awayGoals: Number(awayGoals),
          matchDate: new Date(matchDate).toISOString(),
          venue,
          referee,
          notes,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to update result');
      toast.success('Result updated');
      await loadData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to update result');
    } finally {
      setIsSubmitting(false);
    }
  }

  function getTeamName(teamId: string): string {
    return teams.find((team) => team._id === teamId)?.name || teamId;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Edit results</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <label className="space-y-1 text-sm font-medium">
          <span>Select result</span>
          <select value={selectedResultId} onChange={(event) => loadResult(event.target.value)} className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none dark:border-slate-700 dark:bg-slate-950">
            <option value="">Choose a recorded result</option>
            {results.map((result) => <option key={result._id} value={result._id}>{result.competition} • {getTeamName(result.homeTeam)} {result.homeGoals}-{result.awayGoals} {getTeamName(result.awayTeam)}</option>)}
          </select>
        </label>

        {selectedResultId ? (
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
                <span>Match date</span>
                <Input type="date" value={matchDate} onChange={(event) => setMatchDate(event.target.value)} />
              </label>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-1 text-sm font-medium">
                <span>Home team</span>
                <select value={homeTeam} onChange={(event) => setHomeTeam(event.target.value)} className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none dark:border-slate-700 dark:bg-slate-950">
                  {teams.filter((team) => team.competition === competition).map((team) => <option key={team._id} value={team._id}>{team.name}</option>)}
                </select>
              </label>
              <label className="space-y-1 text-sm font-medium">
                <span>Away team</span>
                <select value={awayTeam} onChange={(event) => setAwayTeam(event.target.value)} className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none dark:border-slate-700 dark:bg-slate-950">
                  {teams.filter((team) => team.competition === competition).map((team) => <option key={team._id} value={team._id}>{team.name}</option>)}
                </select>
              </label>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-1 text-sm font-medium">
                <span>Home goals</span>
                <Input type="number" min="0" value={homeGoals} onChange={(event) => setHomeGoals(event.target.value)} />
              </label>
              <label className="space-y-1 text-sm font-medium">
                <span>Away goals</span>
                <Input type="number" min="0" value={awayGoals} onChange={(event) => setAwayGoals(event.target.value)} />
              </label>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-1 text-sm font-medium">
                <span>Venue</span>
                <Input value={venue} onChange={(event) => setVenue(event.target.value)} />
              </label>
              <label className="space-y-1 text-sm font-medium">
                <span>Referee</span>
                <Input value={referee} onChange={(event) => setReferee(event.target.value)} />
              </label>
            </div>
            <label className="space-y-1 text-sm font-medium">
              <span>Match notes</span>
              <textarea value={notes} onChange={(event) => setNotes(event.target.value)} className="min-h-24 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none dark:border-slate-700 dark:bg-slate-950" />
            </label>
            <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? 'Saving changes...' : 'Save edits'}</Button>
          </form>
        ) : null}
      </CardContent>
    </Card>
  );
}
