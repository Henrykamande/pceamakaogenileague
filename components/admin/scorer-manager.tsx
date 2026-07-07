'use client';

import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2, Trophy } from 'lucide-react';
import { PlayerAvatar } from '@/components/league/player-avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

type TeamOption = { _id: string; name: string; competition: 'Men' | 'Ladies' };
type PlayerOption = { _id: string; name: string; photo?: string; team: string; competition: 'Men' | 'Ladies'; goals: number };
type MatchOption = { _id: string; competition: 'Men' | 'Ladies'; homeTeam: string; awayTeam: string; homeGoals: number; awayGoals: number; matchDate: string };

const selectClass =
    'flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none dark:border-slate-700 dark:bg-slate-950';

export function ScorerManager() {
    const [teams, setTeams] = useState<TeamOption[]>([]);
    const [players, setPlayers] = useState<PlayerOption[]>([]);
    const [matches, setMatches] = useState<MatchOption[]>([]);

    const [matchId, setMatchId] = useState('');
    const [rows, setRows] = useState<{ player: string; goals: string }[]>([{ player: '', goals: '1' }]);
    const [posting, setPosting] = useState(false);

    async function loadData() {
        try {
            const [teamsRes, playersRes, resultsRes] = await Promise.all([
                fetch('/api/teams'),
                fetch('/api/players'),
                fetch('/api/results'),
            ]);
            const teamsData = await teamsRes.json();
            const playersData = await playersRes.json();
            const resultsData = await resultsRes.json();
            setTeams(teamsData.teams || []);
            setPlayers(playersData.players || []);
            setMatches(resultsData.results || []);
        } catch {
            toast.error('Unable to load scorer data');
        }
    }

    useEffect(() => {
        void loadData();
    }, []);

    function getTeamName(teamId: string) {
        return teams.find((team) => team._id === teamId)?.name || teamId;
    }

    const selectedMatch = matches.find((match) => match._id === matchId);
    const eligiblePlayers = useMemo(() => {
        if (!selectedMatch) return [];
        return players.filter((player) => player.team === selectedMatch.homeTeam || player.team === selectedMatch.awayTeam);
    }, [players, selectedMatch]);

    async function postScorers(event: React.FormEvent) {
        event.preventDefault();
        if (!matchId) {
            toast.error('Select a match');
            return;
        }
        const scorers = rows
            .filter((row) => row.player && Number(row.goals) > 0)
            .map((row) => ({ player: row.player, goals: Number(row.goals) }));
        if (!scorers.length) {
            toast.error('Add at least one scorer');
            return;
        }
        setPosting(true);
        try {
            const response = await fetch(`/api/results/${matchId}/scorers`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ scorers }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Unable to record scorers');
            toast.success('Scorers recorded');
            setRows([{ player: '', goals: '1' }]);
            setMatchId('');
            await loadData();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Unable to record scorers');
        } finally {
            setPosting(false);
        }
    }

    const topMen = players.filter((player) => player.competition === 'Men')[0];
    const topLadies = players.filter((player) => player.competition === 'Ladies')[0];

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 font-display uppercase tracking-tight">
                    <Trophy className="h-5 w-5 text-gold" /> Match goalscorers
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Live top scorers */}
                <div className="grid gap-3 sm:grid-cols-2">
                    {[
                        { label: 'Men', leader: topMen },
                        { label: 'Ladies', leader: topLadies },
                    ].map(({ label, leader }) => (
                        <div key={label} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-gradient-to-r from-amber-50 to-transparent p-3 dark:border-slate-800 dark:from-amber-950/20">
                            <span className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-gold">
                                <Trophy className="h-3.5 w-3.5" /> {label}
                            </span>
                            {leader ? (
                                <div className="flex min-w-0 flex-1 items-center gap-2">
                                    <PlayerAvatar name={leader.name} photo={leader.photo} size="md" />
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold">{leader.name}</p>
                                        <p className="truncate text-xs text-slate-500">{getTeamName(leader.team)}</p>
                                    </div>
                                    <span className="scoreline ml-auto text-2xl text-gold">{leader.goals}</span>
                                </div>
                            ) : (
                                <p className="text-xs text-slate-400">No scorers yet</p>
                            )}
                        </div>
                    ))}
                </div>

                {/* Post match scorers */}
                <form onSubmit={postScorers} className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                    <label className="space-y-1 text-sm font-medium">
                        <span>Match</span>
                        <select value={matchId} onChange={(e) => { setMatchId(e.target.value); setRows([{ player: '', goals: '1' }]); }} className={selectClass}>
                            <option value="">Select a recorded match</option>
                            {matches.map((match) => (
                                <option key={match._id} value={match._id}>
                                    {match.competition} • {getTeamName(match.homeTeam)} {match.homeGoals}-{match.awayGoals} {getTeamName(match.awayTeam)}
                                </option>
                            ))}
                        </select>
                    </label>

                    {selectedMatch && eligiblePlayers.length === 0 && (
                        <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                            No players are registered for these teams yet. Open the <strong>Players</strong> tab to register players first.
                        </p>
                    )}

                    {selectedMatch && eligiblePlayers.length > 0 && (
                        <>
                            <div className="space-y-2">
                                {rows.map((row, index) => (
                                    <div key={index} className="flex items-center gap-2">
                                        <select
                                            value={row.player}
                                            onChange={(e) => setRows((prev) => prev.map((r, i) => (i === index ? { ...r, player: e.target.value } : r)))}
                                            className={selectClass}
                                        >
                                            <option value="">Select scorer</option>
                                            {eligiblePlayers.map((player) => (
                                                <option key={player._id} value={player._id}>{player.name} ({getTeamName(player.team)})</option>
                                            ))}
                                        </select>
                                        <Input
                                            type="number"
                                            min="1"
                                            value={row.goals}
                                            onChange={(e) => setRows((prev) => prev.map((r, i) => (i === index ? { ...r, goals: e.target.value } : r)))}
                                            className="w-20"
                                            aria-label="Goals"
                                        />
                                        {rows.length > 1 && (
                                            <button type="button" onClick={() => setRows((prev) => prev.filter((_, i) => i !== index))} className="rounded-md p-2 text-slate-400 hover:text-red-600" aria-label="Remove scorer">
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                            <button type="button" onClick={() => setRows((prev) => [...prev, { player: '', goals: '1' }])} className="flex items-center gap-1.5 text-sm font-medium text-brand hover:underline dark:text-accent">
                                <Plus className="h-4 w-4" /> Add another scorer
                            </button>
                            <Button type="submit" className="w-full" disabled={posting}>{posting ? 'Recording...' : 'Record scorers'}</Button>
                        </>
                    )}
                    <p className="text-xs text-slate-400">Recording adds to each player&rsquo;s season tally, so the top scorer updates automatically.</p>
                </form>
            </CardContent>
        </Card>
    );
}
