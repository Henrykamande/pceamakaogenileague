'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Trash2, UserPlus } from 'lucide-react';
import { PlayerAvatar } from '@/components/league/player-avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

type TeamOption = { _id: string; name: string; competition: 'Men' | 'Ladies' };
type PlayerOption = { _id: string; name: string; photo?: string; team: string; competition: 'Men' | 'Ladies'; goals: number };

const selectClass =
    'flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none dark:border-slate-700 dark:bg-slate-950';

export function PlayerManager() {
    const [teams, setTeams] = useState<TeamOption[]>([]);
    const [players, setPlayers] = useState<PlayerOption[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const [competition, setCompetition] = useState<'Men' | 'Ladies'>('Men');
    const [team, setTeam] = useState('');
    const [name, setName] = useState('');
    const [photo, setPhoto] = useState('');
    const [submitting, setSubmitting] = useState(false);

    async function loadData() {
        try {
            const [teamsRes, playersRes] = await Promise.all([fetch('/api/teams'), fetch('/api/players')]);
            const teamsData = await teamsRes.json();
            const playersData = await playersRes.json();
            setTeams(teamsData.teams || []);
            setPlayers(playersData.players || []);
        } catch {
            toast.error('Unable to load players');
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        void loadData();
    }, []);

    function getTeamName(teamId: string) {
        return teams.find((item) => item._id === teamId)?.name || teamId;
    }

    const teamOptions = teams.filter((item) => item.competition === competition);

    async function registerPlayer(event: React.FormEvent) {
        event.preventDefault();
        if (!name.trim() || !team) {
            toast.error('Enter a player name and choose a team');
            return;
        }
        setSubmitting(true);
        try {
            const response = await fetch('/api/players', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: name.trim(), team, competition, photo: photo.trim(), goals: 0 }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Unable to register player');
            toast.success(`${name.trim()} registered`);
            setName('');
            setPhoto('');
            await loadData();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Unable to register player');
        } finally {
            setSubmitting(false);
        }
    }

    async function deletePlayer(id: string, playerName: string) {
        try {
            const response = await fetch(`/api/players/${id}`, { method: 'DELETE' });
            if (!response.ok) throw new Error('Unable to remove player');
            toast.success(`${playerName} removed`);
            await loadData();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Unable to remove player');
        }
    }

    const grouped: Record<'Men' | 'Ladies', PlayerOption[]> = {
        Men: players.filter((player) => player.competition === 'Men'),
        Ladies: players.filter((player) => player.competition === 'Ladies'),
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 font-display uppercase tracking-tight">
                    <UserPlus className="h-5 w-5 text-brand dark:text-accent" /> Register players
                </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-6 lg:grid-cols-2">
                {/* Registration form */}
                <form onSubmit={registerPlayer} className="space-y-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className="space-y-1 text-sm font-medium">
                            <span>Competition</span>
                            <select value={competition} onChange={(e) => { setCompetition(e.target.value as 'Men' | 'Ladies'); setTeam(''); }} className={selectClass}>
                                <option value="Men">Men</option>
                                <option value="Ladies">Ladies</option>
                            </select>
                        </label>
                        <label className="space-y-1 text-sm font-medium">
                            <span>Team</span>
                            <select value={team} onChange={(e) => setTeam(e.target.value)} className={selectClass} required>
                                <option value="">Select team</option>
                                {teamOptions.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}
                            </select>
                        </label>
                    </div>
                    <label className="space-y-1 text-sm font-medium">
                        <span>Player name</span>
                        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Brian Otieno" required />
                    </label>
                    <label className="space-y-1 text-sm font-medium">
                        <span>Photo URL <span className="font-normal text-slate-400">(optional)</span></span>
                        <Input value={photo} onChange={(e) => setPhoto(e.target.value)} placeholder="https://..." />
                    </label>
                    <Button type="submit" className="w-full" disabled={submitting}>{submitting ? 'Registering...' : 'Register player'}</Button>
                    <p className="text-xs text-slate-400">Registered players become selectable when posting match scorers.</p>
                </form>

                {/* Roster */}
                <div className="space-y-4">
                    {(['Men', 'Ladies'] as const).map((label) => (
                        <div key={label}>
                            <h3 className="mb-2 font-display text-xs font-semibold uppercase tracking-wider text-slate-500">{label} roster ({grouped[label].length})</h3>
                            <div className="space-y-1.5">
                                {isLoading ? (
                                    <p className="text-sm text-slate-500">Loading...</p>
                                ) : grouped[label].length ? (
                                    grouped[label].map((player) => (
                                        <div key={player._id} className="flex items-center gap-2 rounded-lg border border-slate-100 p-2 text-sm dark:border-slate-800">
                                            <PlayerAvatar name={player.name} photo={player.photo} size="md" />
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate font-medium">{player.name}</p>
                                                <p className="truncate text-xs text-slate-500">{getTeamName(player.team)}</p>
                                            </div>
                                            <span className="scoreline text-sm text-slate-600 dark:text-slate-300" title="Season goals">{player.goals}</span>
                                            <button type="button" onClick={() => deletePlayer(player._id, player.name)} className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40" aria-label={`Remove ${player.name}`}>
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-sm text-slate-500">No {label.toLowerCase()} players registered yet.</p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
