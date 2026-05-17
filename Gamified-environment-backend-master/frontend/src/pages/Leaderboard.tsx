import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { Card } from '../components/Card';
import { Trophy, Medal, Crown, Zap, TrendingUp, Award, Users, Sparkles, Target } from 'lucide-react';
import { motion } from 'framer-motion';
import { fetchLeaderboard, type LeaderboardEntry } from '../services/LeaderboardService';
import { useAuth } from '../context/AuthContext';

export const Leaderboard: React.FC = () => {
    const { token, user } = useAuth();
    const [leaderboard, setLeaderboard] = useState<(LeaderboardEntry & { isCurrentUser?: boolean })[]>([]);
    const [timeframe, setTimeframe] = useState('ALL_TIME');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        loadLeaderboard();
    }, [timeframe, token]);

    const loadLeaderboard = async () => {
        try {
            setLoading(true);
            setError("");
            
            // Fetch leaderboard data
            const data = await fetchLeaderboard(timeframe);
            
            // Mark current user
            const leaderboardWithCurrent = data.map(entry => ({
                ...entry,
                isCurrentUser: entry.username === user
            }));
            
            setLeaderboard(leaderboardWithCurrent);
        } catch (err) {
            console.error("Failed to load leaderboard:", err);
            setError("Could not load leaderboard");
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-background via-secondary-light/10 to-accent-light/10">
                <Navbar />
                <div className="flex items-center justify-center h-96">
                    <p className="text-lg text-gray-600">Loading leaderboard...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-background via-secondary-light/10 to-accent-light/10">
                <Navbar />
                <div className="flex items-center justify-center h-96">
                    <p className="text-lg text-red-600">{error}</p>
                </div>
            </div>
        );
    }

    const getRankIcon = (rank: number) => {
        if (rank === 1) return <Crown className="w-10 h-10 text-yellow-500 fill-current drop-shadow-lg" />;
        if (rank === 2) return <Medal className="w-9 h-9 text-gray-400 fill-current drop-shadow-md" />;
        if (rank === 3) return <Medal className="w-8 h-8 text-amber-600 fill-current drop-shadow-md" />;
        return null;
    };

    const getRankGradient = (rank: number) => {
        if (rank === 1) return 'from-yellow-100 via-yellow-50 to-white';
        if (rank === 2) return 'from-gray-100 via-gray-50 to-white';
        if (rank === 3) return 'from-amber-100 via-amber-50 to-white';
        return 'from-white to-gray-50';
    };

    const currentUserEntry = leaderboard.find((entry) => entry.isCurrentUser);
    const topThree = leaderboard.slice(0, 3);
    const highestXp = leaderboard[0]?.xp ?? 0;

    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-secondary-light/10 to-accent-light/10">
            <Navbar />
            <div className="container mx-auto px-4 py-8">
                {/* Hero Section */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <div className="bg-gradient-to-r from-secondary to-secondary-dark rounded-3xl p-6 md:p-8 text-white relative overflow-hidden shadow-xl">
                        <div className="relative z-10 text-center">
                            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-bold uppercase tracking-[0.2em] mb-4">
                                <Sparkles className="w-4 h-4" />
                                Eco Rankings
                            </div>
                            <Trophy className="w-14 h-14 mx-auto mb-4" />
                            <h1 className="text-4xl md:text-5xl font-bold mb-2">Leaderboard</h1>
                            <p className="text-base md:text-lg opacity-90">See who is leading the mission and chase the next rank.</p>
                        </div>
                        <div className="absolute right-0 bottom-0 opacity-10">
                            <TrendingUp className="w-64 h-64 transform rotate-12" />
                        </div>
                    </div>
                </motion.div>

                {/* Timeframe Filter */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="flex justify-center mb-6"
                >
                    <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full bg-white/90 p-2 shadow-md ring-1 ring-gray-200">
                        {['DAILY', 'WEEKLY', 'ALL_TIME'].map((tf) => (
                            <motion.button
                                key={tf}
                                onClick={() => setTimeframe(tf)}
                                whileHover={{ scale: 1.03 }}
                                whileTap={{ scale: 0.97 }}
                                className={`rounded-full px-4 py-2 text-sm font-bold transition-all ${timeframe === tf
                                        ? 'bg-gradient-secondary text-white shadow-md'
                                        : 'bg-transparent text-gray-600 hover:bg-gray-100'
                                    }`}
                            >
                                {tf.replace('_', ' ')}
                            </motion.button>
                        ))}
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 max-w-5xl mx-auto"
                >
                    <Card className="p-4 bg-white/95">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Players</p>
                                <p className="text-2xl font-bold text-gray-800 mt-1">{leaderboard.length}</p>
                            </div>
                            <div className="rounded-2xl bg-secondary-light/20 p-3">
                                <Users className="w-5 h-5 text-secondary-dark" />
                            </div>
                        </div>
                    </Card>

                    <Card className="p-4 bg-white/95">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Top Score</p>
                                <p className="text-2xl font-bold text-gray-800 mt-1">{highestXp.toLocaleString()}</p>
                            </div>
                            <div className="rounded-2xl bg-accent-light/40 p-3">
                                <Zap className="w-5 h-5 text-accent-dark fill-current" />
                            </div>
                        </div>
                    </Card>

                    <Card className="p-4 bg-white/95">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Your Rank</p>
                                <p className="text-2xl font-bold text-gray-800 mt-1">
                                    {currentUserEntry ? `#${currentUserEntry.rank}` : 'Unranked'}
                                </p>
                            </div>
                            <div className="rounded-2xl bg-primary-light/20 p-3">
                                <Target className="w-5 h-5 text-primary-dark" />
                            </div>
                        </div>
                    </Card>
                </motion.div>

                {topThree.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 max-w-5xl mx-auto"
                    >
                        {topThree.map((entry) => (
                            <Card
                                key={`spotlight-${entry.username}`}
                                className={`p-5 bg-gradient-to-br ${getRankGradient(entry.rank)} ${entry.isCurrentUser ? 'ring-2 ring-primary/50' : ''}`}
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gray-500 mb-2">
                                            Rank #{entry.rank}
                                        </p>
                                        <h2 className="text-xl font-bold text-gray-800">{entry.displayName}</h2>
                                        <p className="text-sm text-gray-500 mt-1">Level {entry.level}</p>
                                    </div>
                                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/70 shadow-sm">
                                        {getRankIcon(entry.rank) || <Trophy className="w-6 h-6 text-secondary" />}
                                    </div>
                                </div>

                                <div className="mt-4 flex items-center justify-between rounded-2xl bg-white/70 px-4 py-3">
                                    <span className="text-sm font-semibold text-gray-600">XP Earned</span>
                                    <span className="text-lg font-bold text-accent-dark">{entry.xp.toLocaleString()}</span>
                                </div>
                            </Card>
                        ))}
                    </motion.div>
                )}

                {/* Leaderboard List */}
                <div className="max-w-4xl mx-auto space-y-3">
                    {leaderboard.map((entry, index) => (
                        <motion.div
                            key={entry.username}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="relative"
                        >
                            <Card className={`flex items-center gap-3 md:gap-4 p-4 md:p-5 bg-gradient-to-r ${getRankGradient(entry.rank)} ${entry.isCurrentUser ? 'ring-4 ring-primary/50 scale-[1.02] shadow-2xl' : 'shadow-md'
                                } transition-all duration-300 hover:shadow-xl group`}>
                                {/* Rank */}
                                <div className="flex items-center justify-center w-14 md:w-20 shrink-0">
                                    {getRankIcon(entry.rank) || (
                                        <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                                            <span className="text-sm md:text-xl font-bold text-gray-600">#{entry.rank}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Avatar */}
                                <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-gradient-primary flex items-center justify-center text-white font-bold text-lg md:text-2xl shadow-lg group-hover:scale-110 transition-transform shrink-0">
                                    {entry.displayName.charAt(0)}
                                </div>

                                {/* Info */}
                                <div className="flex-1">
                                    <h3 className="text-base md:text-xl font-bold text-gray-800 group-hover:text-primary transition-colors">
                                        {entry.displayName}
                                    </h3>
                                    <div className="flex flex-wrap items-center gap-2 mt-1">
                                        <Award className="w-4 h-4 text-accent" />
                                        <p className="text-sm font-bold text-gray-600">Level {entry.level}</p>
                                        <span className="text-xs text-gray-400">@{entry.username}</span>
                                    </div>
                                </div>

                                {/* XP */}
                                <div className="text-right shrink-0">
                                    <div className="flex items-center gap-2 text-accent font-bold text-lg md:text-2xl justify-end">
                                        <Zap className="w-5 h-5 md:w-6 md:h-6 fill-current" />
                                        <span>{entry.xp.toLocaleString()}</span>
                                    </div>
                                    <p className="text-xs text-gray-500 font-bold mt-1">XP</p>
                                </div>

                                {entry.isCurrentUser && (
                                    <div className="absolute -top-3 -right-2 md:-right-3 bg-gradient-primary text-white text-xs md:text-sm font-bold px-3 py-1.5 md:px-4 md:py-2 rounded-full shadow-lg animate-pulse">
                                        YOU
                                    </div>
                                )}
                            </Card>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
};
