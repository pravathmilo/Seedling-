import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Search, Trophy, Zap, Flame, Target, Award, Sparkles, Plus, Pencil, Trash2, X, Clock, CheckCircle, XCircle, ClipboardList, Image as ImageIcon } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { createChallenge, deleteChallenge, fetchChallenges, fetchMySubmissionDetails, submitChallenge, updateChallenge, fetchAllSubmissions, reviewSubmission, getSubmissionImageBlob } from "../services/ChallangeApi.ts";
import { useAuth } from '../context/AuthContext';
import type { Challenge, Difficulty } from "../types/Challenge.ts";
import type { ChallengeSubmissionDetails } from "../services/ChallangeApi.ts";

type SubmissionMeta = {
    id: number;
    timestamp: number;
    fileName: string;
    status: "PENDING" | "APPROVED" | "REJECTED";
};

type ChallengeForm = {
    title: string;
    description: string;
    difficulty: Difficulty;
    xpReward: number;
};

const INITIAL_FORM: ChallengeForm = {
    title: "",
    description: "",
    difficulty: "EASY",
    xpReward: 50,
};

export const Challenges: React.FC = () => {
    const { role } = useAuth();
    const [challenges, setChallenges] = useState<Challenge[]>([]);
    const [submittedChallengeIds, setSubmittedChallengeIds] = useState<number[]>([]);
    const [submissionDetails, setSubmissionDetails] = useState<Record<number, SubmissionMeta>>({});
    const [allSubmissions, setAllSubmissions] = useState<ChallengeSubmissionDetails[]>([]);
    const [activeTab, setActiveTab] = useState<'challenges' | 'review'>('challenges');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [submittingChallengeId, setSubmittingChallengeId] = useState<number | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState<ChallengeForm>(INITIAL_FORM);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterDifficulty, setFilterDifficulty] = useState('ALL');
    const [rewardAnimation, setRewardAnimation] = useState<{
        title: string;
        subtitle?: string;
        amount?: number;
        tone: 'success' | 'accent';
    } | null>(null);
    const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
    const [previewSubmissionId, setPreviewSubmissionId] = useState<number | null>(null);
    const [loadingImage, setLoadingImage] = useState(false);
    const canManageChallenges = role === 'COMMUNITY_PARTNER' || role === 'ADMIN';
    const canDeleteChallenges = role === 'COMMUNITY_PARTNER' || role === 'ADMIN';
    const canSubmitChallenge = role === 'USER';

    function showRewardAnimation(payload: {
        title: string;
        subtitle?: string;
        amount?: number;
        tone: 'success' | 'accent';
    }) {
        setRewardAnimation(payload);
        window.setTimeout(() => setRewardAnimation(null), 1800);
    }

    function formatSubmittedAt(timestamp: number) {
        return new Date(timestamp).toLocaleString();
    }

    function truncateFileName(fileName: string, maxLength = 28) {
        if (!fileName || fileName.length <= maxLength) {
            return fileName;
        }

        return `${fileName.slice(0, maxLength - 3)}...`;
    }

    useEffect(() => {
        // TODO: Fetch from API
        // setChallenges(MOCK_CHALLENGES);
        loadChallenges();
    }, []);

    const loadChallenges = async () => {
        try {
            setLoading(true);
            setError("");
            const data = await fetchChallenges();
            setChallenges(data);

            let persistedSubmittedIds: number[] = [];
            let persistedDetails: Record<number, SubmissionMeta> = {};
            if (canSubmitChallenge) {
                const details = await fetchMySubmissionDetails();
                persistedSubmittedIds = details.map((item) => item.challengeId);
                persistedDetails = details.reduce<Record<number, SubmissionMeta>>((acc, item) => {
                    acc[item.challengeId] = {
                        id: item.id,
                        timestamp: item.timestamp,
                        fileName: item.fileName,
                        status: item.status,
                    };
                    return acc;
                }, {});
            }

            const idsFromChallengePayload = data
                .filter((challenge) => challenge.completed)
                .map((challenge) => challenge.id);

            setSubmittedChallengeIds(Array.from(new Set([...persistedSubmittedIds, ...idsFromChallengePayload])));
            setSubmissionDetails(persistedDetails);

            if (canManageChallenges) {
                try {
                    const subs = await fetchAllSubmissions();
                    setAllSubmissions(subs);
                } catch (_) { /* non-critical */ }
            }
        } catch (error) {
            setError("Could not load challenges");
        } finally {
            setLoading(false);
        }
    };

    function startCreate() {
        setEditingId(null);
        setForm(INITIAL_FORM);
        setShowForm(true);
        setError("");
        setMessage("");
    }

    function startEdit(challenge: Challenge) {
        setEditingId(challenge.id);
        setForm({
            title: challenge.title,
            description: challenge.description,
            difficulty: challenge.difficulty,
            xpReward: challenge.xpReward,
        });
        setShowForm(true);
        setError("");
        setMessage("");
    }

    function cancelForm() {
        setShowForm(false);
        setEditingId(null);
        setForm(INITIAL_FORM);
    }

    async function handleSaveChallenge() {
        if (!form.title.trim() || !form.description.trim()) {
            setError("Title and description are required");
            return;
        }

        try {
            setSubmitting(true);
            setError("");
            setMessage("");

            if (editingId) {
                await updateChallenge(editingId, form);
            } else {
                await createChallenge(form);
            }

            await loadChallenges();
            cancelForm();
            setMessage(editingId ? "Challenge updated successfully" : "Challenge created successfully");
        } catch (e) {
            setError(editingId ? "Failed to update challenge" : "Failed to create challenge");
        } finally {
            setSubmitting(false);
        }
    }

    async function handleDeleteChallenge(id: number) {
        if (!canDeleteChallenges) return;
        if (!window.confirm("Delete this challenge?")) return;

        try {
            setError("");
            setMessage("");
            await deleteChallenge(id);
            await loadChallenges();
            setMessage("Challenge deleted successfully");
        } catch (e) {
            setError("Failed to delete challenge");
        }
    }

    function pickFileAndSubmit(challengeId: number) {
        if (!canSubmitChallenge) return;

        const input = document.createElement("input");
        input.type = "file";
        input.accept = "image/*,.pdf,.doc,.docx";

        input.onchange = async (event: Event) => {
            const target = event.target as HTMLInputElement;
            const file = target.files?.[0];

            if (!file) return;

            try {
                setSubmittingChallengeId(challengeId);
                setError("");
                setMessage("");

                await submitChallenge(challengeId, file);
                setMessage("Challenge submitted successfully");
                showRewardAnimation({
                    title: 'Submission Sent',
                    subtitle: 'XP will be awarded after review',
                    tone: 'accent',
                });
                setSubmittedChallengeIds((prev) =>
                    prev.includes(challengeId) ? prev : [...prev, challengeId]
                );
                setSubmissionDetails((prev) => ({
                    ...prev,
                    [challengeId]: {
                        id: 0,
                        timestamp: Date.now(),
                        fileName: file.name,
                        status: "PENDING",
                    },
                }));
            } catch (e) {
                setError("Failed to submit challenge");
            } finally {
                setSubmittingChallengeId(null);
            }
        };

        input.click();
    }

    async function handleReview(submissionId: number, status: "APPROVED" | "REJECTED") {
        try {
            await reviewSubmission(submissionId, status);
            setAllSubmissions(prev =>
                prev.map(s => s.id === submissionId ? { ...s, status } : s)
            );
            setMessage(`Submission ${status.toLowerCase()} successfully`);

            if (status === 'APPROVED') {
                const submission = allSubmissions.find(s => s.id === submissionId);
                const challenge = submission
                    ? challenges.find(c => c.id === submission.challengeId)
                    : undefined;

                showRewardAnimation({
                    title: 'XP Awarded',
                    subtitle: submission ? `${submission.username} earned XP` : 'Learner earned XP',
                    amount: challenge?.xpReward,
                    tone: 'success',
                });
            }
        } catch {
            setError("Failed to review submission");
        }
    }

    function openImagePreview(submissionId: number) {
        try {
            setError("");
            setLoadingImage(true);
            // Load image asynchronously
            getSubmissionImageBlob(submissionId)
                .then(url => {
                    setPreviewImageUrl(url);
                    setPreviewSubmissionId(submissionId);
                    setLoadingImage(false);
                })
                .catch(() => {
                    setError("Failed to load submission image");
                    setLoadingImage(false);
                });
        } catch {
            setError("Failed to load image preview");
            setLoadingImage(false);
        }
    }

    function closeImagePreview() {
        // Clean up blob URL to free memory
        if (previewImageUrl && previewImageUrl.startsWith('blob:')) {
            URL.revokeObjectURL(previewImageUrl);
        }
        setPreviewImageUrl(null);
        setPreviewSubmissionId(null);
    }

    const filteredChallenges = challenges.filter(challenge => {
        const matchesSearch = challenge.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            challenge.description.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filterDifficulty === 'ALL' || challenge.difficulty === filterDifficulty;
        return matchesSearch && matchesFilter;
    });

    const getDifficultyVariant = (difficulty: string): "success" | "accent" | "danger" => {
        switch (difficulty) {
            case 'EASY': return 'success';
            case 'MEDIUM': return 'accent';
            case 'HARD': return 'danger';
            default: return 'accent';
        }
    };

    const getDifficultyGradient = (difficulty: string) => {
        switch (difficulty) {
            case 'EASY': return 'from-success-light to-success';
            case 'MEDIUM': return 'from-accent-light to-accent';
            case 'HARD': return 'from-danger-light to-danger';
            default: return 'from-gray-200 to-gray-300';
        }
    };
    if (loading) return <p>Loading challenges...</p>;

    return (

        <div className="min-h-screen bg-gradient-to-br from-background via-accent-light/10 to-primary-light/10">
            <AnimatePresence>
                {rewardAnimation && (
                    <motion.div
                        key={`${rewardAnimation.title}-${rewardAnimation.amount ?? 0}`}
                        initial={{ opacity: 0, y: 20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -28, scale: 1.04 }}
                        transition={{ duration: 0.55, ease: 'easeOut' }}
                        className="fixed top-24 right-8 z-50"
                    >
                        <div
                            className={`rounded-2xl border px-5 py-3 shadow-xl ${rewardAnimation.tone === 'success'
                                ? 'border-green-200 bg-gradient-to-r from-green-100 to-emerald-100'
                                : 'border-amber-200 bg-gradient-to-r from-amber-100 to-yellow-100'}`}
                        >
                            <div className={`text-xs font-semibold tracking-wide ${rewardAnimation.tone === 'success' ? 'text-green-800' : 'text-amber-800'}`}>
                                {rewardAnimation.title}
                            </div>
                            {typeof rewardAnimation.amount === 'number' ? (
                                <div className={`text-2xl font-extrabold ${rewardAnimation.tone === 'success' ? 'text-green-700' : 'text-amber-700'}`}>
                                    +{rewardAnimation.amount} XP
                                </div>
                            ) : (
                                <div className={`text-sm font-semibold ${rewardAnimation.tone === 'success' ? 'text-green-700' : 'text-amber-700'}`}>
                                    {rewardAnimation.subtitle}
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <Navbar />
            <div className="container mx-auto px-4 py-8">
                {/* Hero Section */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <div className="bg-gradient-to-r from-accent to-accent-dark rounded-3xl p-8 text-white relative overflow-hidden shadow-xl">
                        <div className="relative z-10">
                            <div className="flex items-center gap-3 mb-2">
                                <Target className="w-12 h-12" />
                                <h1 className="text-5xl font-bold">Eco Challenges</h1>
                            </div>
                            <p className="text-lg opacity-90">Take on challenges, make a difference, earn rewards!</p>
                        </div>
                        <div className="absolute right-0 bottom-0 opacity-10">
                            <Trophy className="w-64 h-64 transform rotate-12" />
                        </div>
                    </div>
                </motion.div>

                {/* Educator tabs */}
                {canManageChallenges && (
                    <div className="flex gap-2 mb-6">
                        <button
                            onClick={() => setActiveTab('challenges')}
                            className={`px-6 py-3 rounded-xl font-bold transition-all ${activeTab === 'challenges' ? 'bg-accent text-white shadow' : 'bg-white text-gray-600 border'}`}
                        >
                            Challenges
                        </button>
                        <button
                            onClick={() => setActiveTab('review')}
                            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${activeTab === 'review' ? 'bg-accent text-white shadow' : 'bg-white text-gray-600 border'}`}
                        >
                            <ClipboardList className="w-4 h-4" />
                            Review Submissions
                            {allSubmissions.filter(s => s.status === 'PENDING').length > 0 && (
                                <span className="bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
                                    {allSubmissions.filter(s => s.status === 'PENDING').length}
                                </span>
                            )}
                        </button>
                    </div>
                )}

                {/* Review Submissions Panel */}
                {canManageChallenges && activeTab === 'review' && (
                    <div className="space-y-4">
                        {allSubmissions.length === 0 && (
                            <p className="text-gray-500 py-10 text-center">No submissions yet.</p>
                        )}
                        {allSubmissions.map(sub => (
                            <Card key={sub.id} className="flex items-center gap-4 p-4">
                                <div className="flex-1">
                                    <p className="font-bold text-gray-800">{sub.challengeTitle}</p>
                                    <p className="text-sm text-gray-500">
                                        By <span className="font-medium">{sub.username}</span> · {new Date(sub.timestamp).toLocaleString()} · {sub.fileName}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    {sub.status === 'PENDING' ? (
                                        <>
                                            <Button variant="accent" size="sm" icon={<ImageIcon className="w-4 h-4" />} onClick={() => openImagePreview(sub.id)} disabled={loadingImage || previewSubmissionId === sub.id}>Preview</Button>
                                            <Button variant="success" size="sm" icon={<CheckCircle className="w-4 h-4" />} onClick={() => handleReview(sub.id, 'APPROVED')}>Approve</Button>
                                            <Button variant="danger" size="sm" icon={<XCircle className="w-4 h-4" />} onClick={() => handleReview(sub.id, 'REJECTED')}>Reject</Button>
                                        </>
                                    ) : (
                                        <span className={`px-3 py-1 rounded-full text-sm font-bold ${sub.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                            {sub.status}
                                        </span>
                                    )}
                                </div>
                            </Card>
                        ))}
                    </div>
                )}

                {/* Image Preview Modal */}
                <AnimatePresence>
                    {previewImageUrl && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
                            onClick={closeImagePreview}
                        >
                            <motion.div
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.9, opacity: 0 }}
                                className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] flex flex-col shadow-2xl"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <div className="flex items-center justify-between p-4 border-b">
                                    <h3 className="text-lg font-bold text-gray-800">Submission Preview</h3>
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        icon={<X className="w-4 h-4" />}
                                        onClick={closeImagePreview}
                                    />
                                </div>
                                <div className="flex-1 overflow-auto flex items-center justify-center p-4">
                                    {loadingImage ? (
                                        <LoadingSpinner size="lg" variant="accent" />
                                    ) : (
                                        <img
                                            key={previewImageUrl}
                                            src={previewImageUrl || ''}
                                            alt="Submission preview"
                                            className="max-w-full max-h-full object-contain rounded-lg"
                                        />
                                    )}
                                </div>
                                <div className="p-4 border-t flex gap-2 justify-end">
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        onClick={closeImagePreview}
                                    >
                                        Close
                                    </Button>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {activeTab === 'challenges' && (
                <>{/* Search and Filter */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="flex flex-col md:flex-row gap-4 mb-8"
                >
                    <div className="flex-1 relative">
                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Search challenges..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-4 rounded-2xl border-2 border-gray-200 focus:border-accent focus:outline-none transition-all bg-white shadow-sm focus:shadow-md"
                        />
                    </div>
                    <div className="flex gap-2 flex-wrap items-center">
                        {['ALL', 'EASY', 'MEDIUM', 'HARD'].map((difficulty) => (
                            <motion.button
                                key={difficulty}
                                onClick={() => setFilterDifficulty(difficulty)}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className={`px-6 py-4 rounded-xl font-bold transition-all ${filterDifficulty === difficulty
                                    ? 'bg-gradient-primary text-white shadow-lg'
                                    : 'bg-white text-gray-600 hover:bg-gray-50 shadow-sm'
                                    }`}
                            >
                                {difficulty}
                            </motion.button>
                        ))}

                        {canManageChallenges && (
                            <motion.div
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <Button
                                    variant="primary"
                                    icon={<Plus className="w-5 h-5" />}
                                    onClick={startCreate}
                                >
                                    Create
                                </Button>
                            </motion.div>
                        )}
                    </div>
                </motion.div>

                {error && (
                    <div className="mb-4 rounded-xl border border-danger/30 bg-danger/10 p-3 text-danger font-medium">
                        {error}
                    </div>
                )}

                {message && (
                    <div className="mb-4 rounded-xl border border-success/30 bg-success/10 p-3 text-success-dark font-medium">
                        {message}
                    </div>
                )}

                {canManageChallenges && showForm && (
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-8"
                    >
                        <Card className="p-6 space-y-4">
                            <div className="flex justify-between items-center">
                                <h2 className="text-2xl font-bold">
                                    {editingId ? "Edit Challenge" : "Create Challenge"}
                                </h2>
                                <Button variant="secondary" size="sm" icon={<X className="w-4 h-4" />} onClick={cancelForm}>
                                    Close
                                </Button>
                            </div>

                            <input
                                type="text"
                                value={form.title}
                                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                                placeholder="Challenge title"
                                className="w-full border rounded-xl p-3"
                            />

                            <textarea
                                value={form.description}
                                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                                placeholder="Challenge description"
                                className="w-full border rounded-xl p-3 min-h-28"
                            />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <select
                                    value={form.difficulty}
                                    onChange={(e) => setForm((prev) => ({ ...prev, difficulty: e.target.value as Difficulty }))}
                                    className="w-full border rounded-xl p-3"
                                >
                                    <option value="EASY">EASY</option>
                                    <option value="MEDIUM">MEDIUM</option>
                                    <option value="HARD">HARD</option>
                                </select>

                                <input
                                    type="number"
                                    min={1}
                                    value={form.xpReward}
                                    onChange={(e) => setForm((prev) => ({ ...prev, xpReward: Number(e.target.value) || 0 }))}
                                    className="w-full border rounded-xl p-3"
                                    placeholder="XP reward"
                                />
                            </div>

                            <div className="flex gap-3">
                                <Button variant="primary" onClick={handleSaveChallenge} disabled={submitting}>
                                    {submitting ? "Saving..." : editingId ? "Update" : "Create"}
                                </Button>
                                <Button variant="secondary" onClick={cancelForm} disabled={submitting}>
                                    Cancel
                                </Button>
                            </div>
                        </Card>
                    </motion.div>
                )}

                {/* Challenges Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredChallenges.map((challenge, index) => (
                        (() => {
                            const isCompleted = submittedChallengeIds.includes(challenge.id) || !!challenge.completed;
                            const details = submissionDetails[challenge.id];

                            return (
                        <motion.div
                            key={challenge.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                        >
                            <Card className="h-full flex flex-col p-6 hover:shadow-2xl transition-all duration-300 group">
                                {/* Header with Trophy */}
                                <div className="flex items-start justify-between mb-4">
                                    <div className={`p-3 rounded-xl bg-gradient-to-br ${getDifficultyGradient(challenge.difficulty)} shadow-md`}>
                                        <Trophy className="w-8 h-8 text-white" />
                                    </div>
                                    <Badge
                                        label={challenge.difficulty}
                                        variant={getDifficultyVariant(challenge.difficulty)}
                                        icon={<Sparkles className="w-3 h-3" />}
                                    />
                                </div>

                                {isCompleted && (
                                    <div className="mb-3 space-y-2">
                                        {details?.status === "PENDING" && (
                                            <Badge label="Pending Review" variant="accent" icon={<Clock className="w-3 h-3" />} />
                                        )}
                                        {details?.status === "APPROVED" && (
                                            <Badge label="Approved ✓" variant="success" icon={<CheckCircle className="w-3 h-3" />} />
                                        )}
                                        {details?.status === "REJECTED" && (
                                            <Badge label="Rejected" variant="danger" icon={<XCircle className="w-3 h-3" />} />
                                        )}
                                        {!details?.status && (
                                            <Badge label="Completed" variant="success" icon={<Award className="w-3 h-3" />} />
                                        )}
                                        {details && (
                                            <p className="text-xs text-gray-500">
                                                Submitted on {formatSubmittedAt(details.timestamp)}
                                                {details.fileName && (
                                                    <>
                                                        {" • "}
                                                        <span title={details.fileName}>
                                                            {truncateFileName(details.fileName)}
                                                        </span>
                                                    </>
                                                )}
                                            </p>
                                        )}
                                    </div>
                                )}

                                {/* Title */}
                                <h3 className="text-2xl font-bold text-gray-800 mb-2 group-hover:text-accent transition-colors">
                                    {challenge.title}
                                </h3>

                                {/* Description */}
                                <p className="text-gray-600 mb-4 flex-1 leading-relaxed">
                                    {challenge.description}
                                </p>

                                {/* XP Reward */}
                                <div className="flex items-center justify-between mb-4 p-3 bg-gradient-to-r from-accent-light/20 to-primary-light/20 rounded-xl">
                                    <span className="text-sm font-bold text-gray-600">Reward</span>
                                    <div className="flex items-center gap-2">
                                        <Zap className="w-5 h-5 text-accent fill-current" />
                                        <span className="text-xl font-bold text-accent">{challenge.xpReward} XP</span>
                                    </div>
                                </div>

                                {/* Action Button */}
                                <Button
                                    variant="primary"
                                    fullWidth
                                    size="md"
                                    icon={<Award className="w-5 h-5" />}
                                    className="group-hover:scale-105 transition-transform"
                                    disabled={!canSubmitChallenge || submittingChallengeId === challenge.id || isCompleted}
                                    onClick={() => pickFileAndSubmit(challenge.id)}
                                >
                                    {canSubmitChallenge && submittingChallengeId === challenge.id
                                        ? "Submitting..."
                                        : isCompleted
                                            ? "Completed"
                                            : "Start Challenge"}
                                </Button>

                                {canManageChallenges && (
                                    <div className="mt-3 flex gap-2">
                                        <Button
                                            variant="secondary"
                                            fullWidth
                                            size="sm"
                                            icon={<Pencil className="w-4 h-4" />}
                                            onClick={() => startEdit(challenge)}
                                        >
                                            Edit
                                        </Button>
                                        {canDeleteChallenges && (
                                            <Button
                                                variant="danger"
                                                fullWidth
                                                size="sm"
                                                icon={<Trash2 className="w-4 h-4" />}
                                                onClick={() => handleDeleteChallenge(challenge.id)}
                                            >
                                                Delete
                                            </Button>
                                        )}
                                    </div>
                                )}
                            </Card>
                        </motion.div>
                            );
                        })()
                    ))}
                </div>

                {/* Empty State */}
                {filteredChallenges.length === 0 && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-20"
                    >
                        <div className="bg-gradient-to-br from-gray-100 to-gray-200 w-32 h-32 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Flame className="w-16 h-16 text-gray-400" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-700 mb-2">No challenges found</h3>
                        <p className="text-gray-500 text-lg">Try adjusting your filters to see more challenges!</p>
                    </motion.div>
                )}
                </>)}
            </div>
        </div>
    );
};

