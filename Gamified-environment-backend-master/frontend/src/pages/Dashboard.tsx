import React, { useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { ProgressBar } from '../components/ProgressBar';
import { Trophy, Flame, Zap, BookOpen, Star, Target, Award, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getCurrentUser } from '../services/UserService';
import { api } from '../services/api';
import { fetchLessons } from '../services/LessonService';
import type { UserProfile } from '../types/UserProfile';

interface LeaderboardEntry {
    rank: number;
    username: string;
    displayName: string;
    xp: number;
    level: number;
}

export const Dashboard: React.FC = () => {
    const navigate = useNavigate();
    const { token, logout } = useAuth();

    const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
    const [completedCount, setCompletedCount] = useState(0);
    const [totalCount, setTotalCount] = useState(0);
    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

    useEffect(() => {
        if (!token) return;

        // Fetch user profile
        getCurrentUser(token)
            .then(setCurrentUser)
            .catch((error) => {
                if (error instanceof Error && error.message === "Unauthorized") {
                    logout();
                    navigate("/login");
                    return;
                }
                console.error(error);
            });

        // Fetch lesson progress
        api.get('/modules', token).then(async (mods: any[]) => {
            let completed = 0;
            let total = 0;
            await Promise.all(mods.map(async (m: any) => {
                try {
                    const lessons = await fetchLessons(m.id, token);
                    const published = lessons.filter((l: any) => l.published !== false);
                    total += published.length;
                    completed += published.filter((l: any) => l.completed).length;
                } catch { /* skip */ }
            }));
            setCompletedCount(completed);
            setTotalCount(total);
        }).catch(console.error);

        // Fetch leaderboard top 5
        api.get('/leaderboard/top', token).then((data: LeaderboardEntry[]) => {
            setLeaderboard(data.slice(0, 5));
        }).catch(console.error);
    }, [token, logout, navigate]);

    const progressPercent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
    const streak = currentUser?.streak ?? 0;
    const xp = currentUser?.xp ?? 0;
    const badgeCount = currentUser?.badges?.length ?? 0;
    const displayName = currentUser?.displayName || currentUser?.username || 'Champion';

    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-primary-light/10 to-secondary-light/10">
            <Navbar />

            <div className="container mx-auto px-4 py-8">
                {/* Hero Section */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <div className="bg-gradient-primary rounded-3xl p-8 text-white relative overflow-hidden shadow-xl">
                        <div className="relative z-10">
                            <h1 className="text-4xl font-bold mb-2">Welcome back, {displayName}! 🎉</h1>
                            <p className="text-lg opacity-90">You're on fire! Keep up the amazing work.</p>
                        </div>

                        {/* Decorative Elements */}
                        <div className="absolute right-0 top-0 opacity-10">
                            <Trophy className="w-64 h-64 transform rotate-12" />
                        </div>
                        <div className="absolute left-10 bottom-0 opacity-10">
                            <Star className="w-32 h-32" />
                        </div>
                    </div>
                </motion.div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                    >
                        <Card className="p-6 bg-gradient-to-br from-accent-light to-accent hover:shadow-xl">
                            <div className="flex items-center justify-between mb-3">
                                <div className="bg-white/30 p-3 rounded-xl">
                                    <Flame className="w-8 h-8 text-white" />
                                </div>
                                <span className="text-3xl font-bold text-white">{streak}</span>
                            </div>
                            <h3 className="text-white font-bold text-lg">Day Streak</h3>
                            <p className="text-white/80 text-sm">Keep it going!</p>
                        </Card>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <Card className="p-6 bg-gradient-primary hover:shadow-xl">
                            <div className="flex items-center justify-between mb-3">
                                <div className="bg-white/30 p-3 rounded-xl">
                                    <Zap className="w-8 h-8 text-white" />
                                </div>
                                <span className="text-3xl font-bold text-white">{xp.toLocaleString()}</span>
                            </div>
                            <h3 className="text-white font-bold text-lg">Total XP</h3>
                            <p className="text-white/80 text-sm">Level {currentUser?.level ?? 1}</p>
                        </Card>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <Card className="p-6 bg-gradient-success hover:shadow-xl">
                            <div className="flex items-center justify-between mb-3">
                                <div className="bg-white/30 p-3 rounded-xl">
                                    <Target className="w-8 h-8 text-white" />
                                </div>
                                <span className="text-3xl font-bold text-white">{completedCount}/{totalCount}</span>
                            </div>
                            <h3 className="text-white font-bold text-lg">Lessons Done</h3>
                            <p className="text-white/80 text-sm">{progressPercent}% complete</p>
                        </Card>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                    >
                        <Card className="p-6 bg-gradient-to-br from-secondary to-secondary-dark hover:shadow-xl">
                            <div className="flex items-center justify-between mb-3">
                                <div className="bg-white/30 p-3 rounded-xl">
                                    <Award className="w-8 h-8 text-white" />
                                </div>
                                <span className="text-3xl font-bold text-white">{badgeCount}</span>
                            </div>
                            <h3 className="text-white font-bold text-lg">Badges Earned</h3>
                            <p className="text-white/80 text-sm">Keep earning more!</p>
                        </Card>
                    </motion.div>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Current Progress */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Current Unit */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.5 }}
                        >
                            <Card className="p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-2xl font-bold text-gray-800">Lesson Progress</h2>
                                    <Badge
                                        label="In Progress"
                                        variant="primary"
                                        icon={<TrendingUp className="w-4 h-4" />}
                                    />
                                </div>

                                <div className="bg-gradient-to-r from-primary-light/20 to-secondary-light/20 rounded-2xl p-6 mb-4">
                                    <h3 className="text-xl font-bold text-gray-800 mb-2">Overall Completion</h3>
                                    <p className="text-gray-600 mb-4">{completedCount} of {totalCount} lessons completed</p>

                                    <ProgressBar progress={progressPercent} variant="primary" />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <Button
                                        variant="primary"
                                        icon={<BookOpen className="w-5 h-5" />}
                                        className="w-full"
                                        onClick={() => navigate('/lessons')}
                                    >
                                        Continue Learning
                                    </Button>
                                    <Button
                                        variant="secondary"
                                        icon={<Trophy className="w-5 h-5" />}
                                        className="w-full"
                                        onClick={() => navigate('/challenges')}
                                    >
                                        View Challenges
                                    </Button>
                                </div>
                            </Card>
                        </motion.div>

                        {/* Quick Actions */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.6 }}
                        >
                            <Card className="p-6">
                                <h2 className="text-2xl font-bold text-gray-800 mb-4">Quick Actions</h2>
                                <div className="grid grid-cols-2 gap-4">
                                    {[
                                        { icon: BookOpen, label: 'Lessons', color: 'from-primary to-primary-dark', path: '/lessons' },
                                        { icon: Trophy, label: 'Challenges', color: 'from-accent to-accent-dark', path: '/challenges' },
                                        { icon: TrendingUp, label: 'Leaderboard', color: 'from-secondary to-secondary-dark', path: '/leaderboard' },
                                        { icon: Award, label: 'Achievements', color: 'from-success to-success-dark', path: '/profile' },
                                    ].map((action, i) => (
                                        <motion.div
                                            key={i}
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                            className={`bg-gradient-to-br ${action.color} p-6 rounded-xl cursor-pointer shadow-md hover:shadow-lg transition-shadow`}
                                            onClick={() => navigate(action.path)}
                                        >
                                            <action.icon className="w-8 h-8 text-white mb-2" />
                                            <p className="text-white font-bold">{action.label}</p>
                                        </motion.div>
                                    ))}
                                </div>
                            </Card>
                        </motion.div>
                    </div>

                    {/* Right Column - Sidebar */}
                    <div className="space-y-6">
                        {/* Daily Streak */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.7 }}
                        >
                            <Card className="p-6 border-2 border-accent/30">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-bold text-xl text-gray-700">Daily Streak</h3>
                                    <div className="flex items-center gap-1">
                                        <Flame className="w-6 h-6 text-accent fill-current animate-pulse-glow" />
                                        <span className="font-bold text-2xl text-accent">{streak}</span>
                                    </div>
                                </div>
                                <div className="flex justify-between gap-2">
                                    {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
                                        <div key={i} className="flex flex-col items-center gap-2">
                                            <span className="text-xs font-bold text-gray-400">{day}</span>
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${i < Math.min(streak, 7)
                                                    ? 'bg-accent text-white scale-110 shadow-md'
                                                    : 'bg-gray-100 text-gray-300'
                                                }`}>
                                                {i < Math.min(streak, 7) ? <Zap className="w-5 h-5 fill-current" /> : ''}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        </motion.div>

                        {/* Leaderboard Top 5 */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.8 }}
                        >
                            <Card className="p-6 border-2 border-primary/30">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="bg-primary/20 p-3 rounded-xl">
                                        <Trophy className="w-6 h-6 text-primary" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg text-gray-700">Top Players</h3>
                                        <p className="text-xs text-gray-500 font-bold uppercase">All-time XP</p>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    {leaderboard.map((entry) => {
                                        const isMe = entry.username === currentUser?.username;
                                        const primaryName = entry.displayName || entry.username;
                                        const secondaryName = entry.displayName && entry.displayName !== entry.username
                                            ? `@${entry.username}`
                                            : null;
                                        return (
                                            <div
                                                key={entry.rank}
                                                className={`flex items-center justify-between p-3 rounded-xl transition-colors ${isMe ? 'bg-accent/10 border border-accent/30' : 'hover:bg-gray-50'}`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <span className={`font-bold w-6 text-center ${isMe ? 'text-accent' : 'text-gray-400'}`}>
                                                        {entry.rank}
                                                    </span>
                                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${isMe ? 'bg-accent/20 text-accent' : 'bg-gray-200 text-gray-500'}`}>
                                                        {(entry.displayName || entry.username).charAt(0).toUpperCase()}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className={`font-bold text-sm truncate ${isMe ? 'text-gray-800' : 'text-gray-600'}`}>
                                                            {primaryName}
                                                        </p>
                                                        {secondaryName && (
                                                            <p className="text-[11px] text-gray-400 truncate">{secondaryName}</p>
                                                        )}
                                                    </div>
                                                </div>
                                                <span className="font-bold text-xs text-gray-400">
                                                    {entry.xp.toLocaleString()} XP
                                                </span>
                                            </div>
                                        );
                                    })}
                                    {leaderboard.length === 0 && (
                                        <p className="text-gray-400 text-sm text-center py-2">No data yet</p>
                                    )}
                                </div>
                                <Button variant="primary" size="sm" className="w-full mt-4" onClick={() => navigate('/leaderboard')}>
                                    View Full Leaderboard
                                </Button>
                            </Card>
                        </motion.div>

                        {/* Motivational Tip */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.9 }}
                        >
                            <Card className="p-6 bg-gradient-to-br from-success-light/20 to-primary-light/20 border-2 border-success/30">
                                <div className="flex items-start gap-3">
                                    <div className="bg-success/20 p-2 rounded-lg">
                                        <Star className="w-6 h-6 text-success" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg text-gray-800 mb-1">Pro Tip!</h3>
                                        <p className="text-gray-600 text-sm leading-relaxed">
                                            Complete lessons daily to maintain your streak and earn bonus XP! 🌟
                                        </p>
                                    </div>
                                </div>
                            </Card>
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    );
};

