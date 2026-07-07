import type { ResultDocument } from "@/models/result";
import type { TeamDocument } from "@/models/team";

export type MatchOutcome = "W" | "D" | "L";

export type StandingsRow = {
    position: number;
    teamId: string;
    teamName: string;
    played: number;
    wins: number;
    draws: number;
    losses: number;
    goalsFor: number;
    goalsAgainst: number;
    goalDifference: number;
    points: number;
    cleanSheets: number;
    /** Chronological outcomes (oldest first); render the last 5 for the form guide. */
    form: MatchOutcome[];
};

export function calculateStandings(
    teams: TeamDocument[],
    results: ResultDocument[],
): StandingsRow[] {
    const standings = teams.map((team) => ({
        teamId: team._id.toString(),
        teamName: team.name,
        played: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        goalDifference: 0,
        points: 0,
        cleanSheets: 0,
        form: [] as MatchOutcome[],
    }));
    const rowMap = new Map(standings.map((row) => [row.teamId, row]));

    // Process oldest-first so each team's form guide reads chronologically.
    const orderedResults = [...results].sort(
        (a, b) => new Date(a.matchDate).getTime() - new Date(b.matchDate).getTime(),
    );

    for (const result of orderedResults) {
        const homeRow = rowMap.get(result.homeTeam.toString());
        const awayRow = rowMap.get(result.awayTeam.toString());
        if (!homeRow || !awayRow) continue;

        homeRow.played += 1;
        awayRow.played += 1;
        homeRow.goalsFor += result.homeGoals;
        homeRow.goalsAgainst += result.awayGoals;
        awayRow.goalsFor += result.awayGoals;
        awayRow.goalsAgainst += result.homeGoals;
        homeRow.goalDifference = homeRow.goalsFor - homeRow.goalsAgainst;
        awayRow.goalDifference = awayRow.goalsFor - awayRow.goalsAgainst;

        if (result.homeGoals > result.awayGoals) {
            homeRow.wins += 1;
            awayRow.losses += 1;
            homeRow.points += 3;
            homeRow.form.push("W");
            awayRow.form.push("L");
        } else if (result.homeGoals < result.awayGoals) {
            awayRow.wins += 1;
            homeRow.losses += 1;
            awayRow.points += 3;
            homeRow.form.push("L");
            awayRow.form.push("W");
        } else {
            homeRow.draws += 1;
            awayRow.draws += 1;
            homeRow.points += 1;
            awayRow.points += 1;
            homeRow.form.push("D");
            awayRow.form.push("D");
        }

        // A clean sheet is conceding zero, i.e. the opponent failed to score.
        if (result.awayGoals === 0) homeRow.cleanSheets += 1;
        if (result.homeGoals === 0) awayRow.cleanSheets += 1;
    }

    return standings
        .sort((a, b) => {
            if (b.points !== a.points) return b.points - a.points;
            if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
            if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
            return a.teamName.localeCompare(b.teamName);
        })
        .map((row, index) => ({ ...row, position: index + 1 }));
}
