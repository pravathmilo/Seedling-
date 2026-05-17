import React, {useEffect, useState} from 'react';
import { Navbar } from '../components/Navbar';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { useAuth } from '../context/AuthContext';
import {
    Trophy,
    Flame,
    LogOut,
    TrendingUp,
    Award,
    Gem,
    Pencil,
    Save,
    X
} from 'lucide-react';
import { motion } from 'framer-motion';
import type {UserProfile} from "../types/UserProfile.ts";
import {getCurrentUser} from "../services/UserService.ts";
import { useNavigate } from 'react-router-dom';

function getBadgeLabel(badge: { title?: string; name?: string; code?: string }) {
    return badge.title || badge.name || badge.code || "Achievement";
}

const AVATARS = ["avatar1","avatar2","avatar3","avatar4","avatar5","avatar6"];

export const Profile: React.FC = () => {
    const { logout, token } = useAuth();
    const navigate = useNavigate();
    const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [editMode, setEditMode] = useState(false);
    const [editDisplayName, setEditDisplayName] = useState("");
    const [editAvatar, setEditAvatar] = useState("");
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState("");

    useEffect(() => {
        async function loadUser() {
            if (!token) {
                setLoading(false);
                return;
            }
            try {
                const data = await getCurrentUser(token);
                setCurrentUser(data);
            } catch (error) {
                if (error instanceof Error && error.message === "Unauthorized") {
                    logout();
                    navigate('/login');
                    return;
                }
                console.error(error);
            } finally {
                setLoading(false);
            }
        }
        loadUser();
    }, [token, logout, navigate]);

    function startEdit() {
        if (!currentUser) return;
        setEditDisplayName(currentUser.displayName);
        setEditAvatar(currentUser.avatar || "avatar1");
        setSaveError("");
        setEditMode(true);
    }

    async function handleSave() {
        if (!token || !currentUser) return;
        setSaving(true);
        setSaveError("");
        try {
            const res = await fetch("/api/user/me", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ displayName: editDisplayName, avatar: editAvatar }),
            });
            if (!res.ok) throw new Error("Failed to save");
            const updated = await res.json();
            setCurrentUser(updated);
            setEditMode(false);
        } catch {
            setSaveError("Failed to save changes");
        } finally {
            setSaving(false);
        }
    }

    if (loading)
        return (
            <div className="min-h-screen bg-gradient-to-br from-background via-primary-light/10 to-accent-light/10">
                <Navbar />
                    <p>Loading...</p>;
            </div>)
    if (!currentUser) return (
            <div className="min-h-screen bg-gradient-to-br from-background via-primary-light/10 to-accent-light/10">
                <Navbar />
                    <p>Failed to load profile.</p>;
            </div>)


    // Keep frontend progress math consistent with backend:
    // level = floor(sqrt(xp / 100)) + 1
    const currentLevel = currentUser?.level ?? 1;
    const currentXp = currentUser?.xp ?? 0;
    const currentLevelMinXp = 100 * Math.pow(Math.max(currentLevel - 1, 0), 2);
    const nextLevelMinXp = 100 * Math.pow(currentLevel, 2);
    const xpInCurrentLevel = Math.max(currentXp - currentLevelMinXp, 0);
    const xpNeededForLevel = Math.max(nextLevelMinXp - currentLevelMinXp, 1);
    const progressPercent = Math.min((xpInCurrentLevel / xpNeededForLevel) * 100, 100);

    const unlockedBadges = currentUser?.badges?.length || 0;

    const roleColor =
        currentUser.role === "EDUCATOR"
            ? "text-purple-600"
            : "text-primary-400";

    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-primary-light/10 to-accent-light/10">
            <Navbar />

            <div className="container mx-auto px-4 py-8">
                {/* ================= HEADER ================= */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
                    <Card className="mb-8 relative overflow-hidden p-0 shadow-2xl rounded-3xl">
                        <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-r from-primary via-secondary to-accent" />

                        <div className="relative pt-24 pb-8 px-8">
                            <div className="flex flex-col md:flex-row items-center gap-8">

                                {/* Avatar */}
                                <div className="w-36 h-36 rounded-full bg-gradient-to-br from-accent to-primary flex items-center justify-center text-white font-bold text-6xl shadow-2xl border-4 border-white">
                                    {currentUser.displayName.charAt(0)}
                                </div>

                                {/* Info */}
                                <div className="flex-1 text-center md:text-left">
                                    {editMode ? (
                                        <div className="space-y-3 mb-4">
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-600 mb-1">Display Name</label>
                                                <input
                                                    type="text"
                                                    value={editDisplayName}
                                                    onChange={e => setEditDisplayName(e.target.value)}
                                                    className="border rounded-xl p-2 w-full max-w-xs"
                                                    maxLength={50}
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-600 mb-2">Avatar</label>
                                                <div className="flex gap-2 flex-wrap">
                                                    {AVATARS.map(av => (
                                                        <button
                                                            key={av}
                                                            onClick={() => setEditAvatar(av)}
                                                            className={`w-12 h-12 rounded-full bg-gradient-to-br from-accent to-primary flex items-center justify-center text-white font-bold text-lg border-2 transition-all ${editAvatar === av ? "border-primary scale-110" : "border-transparent"}`}
                                                        >
                                                            {av.replace("avatar", "")}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                            {saveError && <p className="text-red-500 text-sm">{saveError}</p>}
                                            <div className="flex gap-2">
                                                <Button variant="primary" size="sm" icon={<Save className="w-4 h-4" />} onClick={handleSave} disabled={saving}>
                                                    {saving ? "Saving..." : "Save"}
                                                </Button>
                                                <Button variant="secondary" size="sm" icon={<X className="w-4 h-4" />} onClick={() => setEditMode(false)} disabled={saving}>
                                                    Cancel
                                                </Button>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <h1 className="text-4xl font-bold text-gray-800 mb-1">
                                                {currentUser.displayName}
                                            </h1>
                                            <p className={`font-bold mb-3 uppercase tracking-wide ${roleColor}`}>
                                                {currentUser.role}
                                            </p>
                                        </>
                                    )}

                                    {/* XP Progress */}
                                    <div className="mb-4">
                                        <div className="flex justify-between text-sm text-gray-600 mb-1">
                                            <span>Level {currentUser.level}</span>
                                            <span>{xpInCurrentLevel} / {xpNeededForLevel} XP</span>
                                        </div>

                                        <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${progressPercent}%` }}
                                                transition={{ duration: 1 }}
                                                className="h-full bg-gradient-to-r from-primary to-accent"
                                            />
                                        </div>
                                    </div>

                                    {/* Quick Stats */}
                                    <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                                        <Badge label={`${currentUser.gems} Gems`} variant="secondary" icon={<Gem className="w-4 h-4" />} />
                                        <Badge label={`${currentUser.streak} Day Streak`} variant="danger" icon={<Flame className="w-4 h-4" />} />
                                        <Badge label={`${unlockedBadges} Badges`} variant="accent" icon={<Trophy className="w-4 h-4" />} />
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex gap-3">
                                    {!editMode && (
                                        <Button variant="secondary" size="md" icon={<Pencil className="w-5 h-5" />} onClick={startEdit}>
                                            Edit Profile
                                        </Button>
                                    )}
                                    <Button variant="danger" size="md" onClick={logout} icon={<LogOut className="w-5 h-5" />}>
                                        Logout
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </Card>
                </motion.div>

                {/* ================= BODY ================= */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* LEFT SIDE - Stats */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        className="space-y-6"
                    >
                        <Card className="p-6 rounded-2xl shadow-lg">
                            <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <TrendingUp className="w-6 h-6 text-primary" />
                                Statistics
                            </h2>

                            <div className="space-y-4">
                                <StatRow label="Total XP" value={currentUser.xp} />
                                <StatRow label="Level" value={currentUser.level} />
                                <StatRow label="Gems" value={currentUser.gems} />
                                <StatRow label="Current Streak" value={`${currentUser.streak} days`} />
                            </div>
                        </Card>
                    </motion.div>

                    {/* RIGHT SIDE - Achievements */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="lg:col-span-2"
                    >
                        <Card className="p-6 rounded-2xl shadow-lg">
                            <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                                <Trophy className="w-8 h-8 text-accent" />
                                Achievements
                            </h2>

                            {currentUser.badges.length === 0 ? (
                                <p className="text-gray-500 text-center py-10">
                                    No badges earned yet. Complete challenges to unlock achievements!
                                </p>
                            ) : (
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                                    {currentUser.badges.map((badge) => (
                                        <div key={badge.id} className="text-center">
                                            <div className="aspect-square rounded-2xl bg-gradient-to-br from-yellow-400 to-yellow-200 p-1 shadow-xl">
                                                <div className="w-full h-full bg-white rounded-xl flex items-center justify-center">
                                                    <Award className="w-16 h-16 text-gray-700" />
                                                </div>
                                            </div>
                                            <p className="font-bold text-sm text-gray-800 mt-3">{getBadgeLabel(badge)}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </Card>
                    </motion.div>

                </div>
            </div>
        </div>
    );
};

/* ================= Reusable Stat Component ================= */

const StatRow = ({ label, value }: { label: string; value: any }) => (
    <div className="flex justify-between items-center p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition">
        <span className="text-gray-600 font-medium">{label}</span>
        <span className="font-bold text-xl text-primary">{value}</span>
    </div>
);
