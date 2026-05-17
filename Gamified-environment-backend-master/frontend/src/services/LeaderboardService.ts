import { api } from './api';

export interface LeaderboardEntry {
    rank: number;
    username: string;
    displayName: string;
    xp: number;
    level: number;
    avatar: string;
}

export async function fetchLeaderboard(timeframe: string = 'ALL_TIME'): Promise<LeaderboardEntry[]> {
    const response = await api.get(`/leaderboard/top?timeframe=${timeframe}`);
    return response as LeaderboardEntry[];
}

export async function getMyRank(token: string): Promise<{ username: string; rank: number }> {
    const response = await api.get('/leaderboard/rank', token);
    return response as { username: string; rank: number };
}

export async function updateLeaderboard(token: string): Promise<void> {
    await api.post('/leaderboard/update', {}, token);
}
