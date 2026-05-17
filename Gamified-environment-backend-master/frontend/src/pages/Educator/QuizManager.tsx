import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Navbar } from "../../components/Navbar";
import { Card } from "../../components/Card";
import { Button } from "../../components/Button";
import { BackButton } from "../../components/BackButton";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../services/api";
import { Plus, Trash2, Save, Trophy, Clock, Percent } from "lucide-react";

type Question = {
    id?: number;
    question: string;
    optionA: string;
    optionB: string;
    optionC: string;
    optionD: string;
    correctOption: "A" | "B" | "C" | "D";
};

const BLANK_QUESTION: Question = {
    question: "",
    optionA: "",
    optionB: "",
    optionC: "",
    optionD: "",
    correctOption: "A",
};

export const QuizManager: React.FC = () => {
    const { lessonId } = useParams();
    const { token } = useAuth();

    const [quiz, setQuiz] = useState<any>(null);
    const [lessonTitle, setLessonTitle] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Quiz settings form
    const [quizTitle, setQuizTitle] = useState("Lesson Quiz");
    const [passingScore, setPassingScore] = useState(70);
    const [timeLimitSeconds, setTimeLimitSeconds] = useState<number | "">("");

    // Questions
    const [questions, setQuestions] = useState<Question[]>([]);
    const [editingQ, setEditingQ] = useState<Question>(BLANK_QUESTION);
    const [editingQId, setEditingQId] = useState<number | null>(null); // null = new
    const [showQForm, setShowQForm] = useState(false);
    const [savingQ, setSavingQ] = useState(false);

    useEffect(() => {
        if (!token || !lessonId) return;
        loadData();
    }, [token, lessonId]);

    async function loadData() {
        setLoading(true);
        try {
            const lesson = await api.get(`/lessons/${lessonId}`, token!);
            setLessonTitle(lesson.title);

            const q = await api.getQuiz(Number(lessonId), token!);
            if (q) {
                setQuiz(q);
                setQuizTitle(q.title || "Lesson Quiz");
                setPassingScore(q.passingScore ?? 70);
                setTimeLimitSeconds(q.timeLimitSeconds ?? "");
                setQuestions(q.questions || []);
            }
        } catch {
            setError("Failed to load lesson data");
        } finally {
            setLoading(false);
        }
    }

    async function handleCreateOrUpdateQuiz() {
        if (!token) return;
        setSaving(true);
        setError("");
        setMessage("");
        try {
            const payload = {
                title: quizTitle,
                passingScore,
                timeLimitSeconds: timeLimitSeconds === "" ? null : timeLimitSeconds,
            };
            if (quiz) {
                const updated = await api.updateQuiz(quiz.id, payload, token);
                setQuiz(updated);
                setMessage("Quiz settings saved");
            } else {
                const created = await api.createQuiz(Number(lessonId), payload, token);
                setQuiz(created);
                setMessage("Quiz created! Now add questions below.");
            }
        } catch {
            setError("Failed to save quiz");
        } finally {
            setSaving(false);
        }
    }

    async function handleDeleteQuiz() {
        if (!token || !quiz) return;
        if (!window.confirm("Delete this quiz and all its questions?")) return;
        try {
            await api.deleteQuiz(quiz.id, token);
            setQuiz(null);
            setQuestions([]);
            setMessage("Quiz deleted");
        } catch {
            setError("Failed to delete quiz");
        }
    }

    function startNewQuestion() {
        setEditingQId(null);
        setEditingQ(BLANK_QUESTION);
        setShowQForm(true);
    }

    function startEditQuestion(q: Question) {
        setEditingQId(q.id ?? null);
        setEditingQ({ ...q });
        setShowQForm(true);
    }

    async function handleSaveQuestion() {
        if (!token || !quiz) return;
        if (!editingQ.question.trim() || !editingQ.optionA.trim() || !editingQ.optionB.trim()) {
            setError("Question and at least options A and B are required");
            return;
        }
        setSavingQ(true);
        setError("");
        try {
            if (editingQId != null) {
                const updated = await api.updateQuestion(editingQId, editingQ, token);
                setQuestions(prev => prev.map(q => q.id === editingQId ? updated : q));
            } else {
                const created = await api.addQuestion(quiz.id, editingQ, token);
                setQuestions(prev => [...prev, created]);
            }
            setShowQForm(false);
            setEditingQ(BLANK_QUESTION);
            setEditingQId(null);
        } catch {
            setError("Failed to save question");
        } finally {
            setSavingQ(false);
        }
    }

    async function handleDeleteQuestion(questionId: number) {
        if (!token) return;
        if (!window.confirm("Delete this question?")) return;
        try {
            await api.deleteQuestion(questionId, token);
            setQuestions(prev => prev.filter(q => q.id !== questionId));
        } catch {
            setError("Failed to delete question");
        }
    }

    if (loading) return (
        <div className="min-h-screen">
            <Navbar />
            <div className="p-10">Loading...</div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-primary-light/10 to-accent-light/10">
            <Navbar />
            <div className="container mx-auto px-4 py-8 max-w-3xl">
                <BackButton />

                <div className="flex items-center gap-3 mb-6 mt-4">
                    <Trophy className="w-8 h-8 text-yellow-500" />
                    <div>
                        <h1 className="text-3xl font-bold">Quiz Manager</h1>
                        <p className="text-gray-500">{lessonTitle}</p>
                    </div>
                </div>

                {message && <div className="mb-4 p-3 rounded-xl bg-green-50 border border-green-200 text-green-700 font-medium">{message}</div>}
                {error && <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 font-medium">{error}</div>}

                {/* Quiz Settings Card */}
                <Card className="p-6 mb-6">
                    <h2 className="text-xl font-bold mb-4">{quiz ? "Quiz Settings" : "Create Quiz"}</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-600 mb-1">Quiz Title</label>
                            <input
                                type="text"
                                value={quizTitle}
                                onChange={e => setQuizTitle(e.target.value)}
                                className="w-full border rounded-xl p-3"
                                placeholder="Lesson Quiz"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-600 mb-1 flex items-center gap-1">
                                    <Percent className="w-4 h-4" /> Passing Score (%)
                                </label>
                                <input
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={passingScore}
                                    onChange={e => setPassingScore(Number(e.target.value))}
                                    className="w-full border rounded-xl p-3"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-600 mb-1 flex items-center gap-1">
                                    <Clock className="w-4 h-4" /> Time Limit (seconds, blank = none)
                                </label>
                                <input
                                    type="number"
                                    min={0}
                                    value={timeLimitSeconds}
                                    onChange={e => setTimeLimitSeconds(e.target.value === "" ? "" : Number(e.target.value))}
                                    className="w-full border rounded-xl p-3"
                                    placeholder="No limit"
                                />
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <Button variant="primary" icon={<Save className="w-4 h-4" />} onClick={handleCreateOrUpdateQuiz} disabled={saving}>
                                {saving ? "Saving..." : quiz ? "Save Settings" : "Create Quiz"}
                            </Button>
                            {quiz && (
                                <Button variant="danger" onClick={handleDeleteQuiz}>
                                    Delete Quiz
                                </Button>
                            )}
                        </div>
                    </div>
                </Card>

                {/* Questions section — only available once quiz exists */}
                {quiz && (
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold">Questions ({questions.length})</h2>
                            <Button variant="primary" size="sm" icon={<Plus className="w-4 h-4" />} onClick={startNewQuestion}>
                                Add Question
                            </Button>
                        </div>

                        {/* Question form */}
                        {showQForm && (
                            <Card className="p-6 mb-4 border-2 border-primary/20">
                                <h3 className="font-bold text-lg mb-4">{editingQId != null ? "Edit Question" : "New Question"}</h3>
                                <div className="space-y-3">
                                    <textarea
                                        value={editingQ.question}
                                        onChange={e => setEditingQ(q => ({ ...q, question: e.target.value }))}
                                        placeholder="Question text"
                                        className="w-full border rounded-xl p-3 min-h-[80px]"
                                    />
                                    {(["A", "B", "C", "D"] as const).map(opt => (
                                        <div key={opt} className="flex gap-2 items-center">
                                            <span className="font-bold w-6 text-gray-500">{opt}.</span>
                                            <input
                                                type="text"
                                                value={editingQ[`option${opt}` as keyof Question] as string}
                                                onChange={e => setEditingQ(q => ({ ...q, [`option${opt}`]: e.target.value }))}
                                                placeholder={`Option ${opt}`}
                                                className="flex-1 border rounded-xl p-3"
                                            />
                                        </div>
                                    ))}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-600 mb-1">Correct Answer</label>
                                        <select
                                            value={editingQ.correctOption}
                                            onChange={e => setEditingQ(q => ({ ...q, correctOption: e.target.value as "A" | "B" | "C" | "D" }))}
                                            className="border rounded-xl p-3 w-32"
                                        >
                                            <option value="A">A</option>
                                            <option value="B">B</option>
                                            <option value="C">C</option>
                                            <option value="D">D</option>
                                        </select>
                                    </div>
                                    <div className="flex gap-3">
                                        <Button variant="primary" icon={<Save className="w-4 h-4" />} onClick={handleSaveQuestion} disabled={savingQ}>
                                            {savingQ ? "Saving..." : "Save Question"}
                                        </Button>
                                        <Button variant="secondary" onClick={() => { setShowQForm(false); setEditingQ(BLANK_QUESTION); }}>Cancel</Button>
                                    </div>
                                </div>
                            </Card>
                        )}

                        {/* Question list */}
                        <div className="space-y-3">
                            {questions.length === 0 && !showQForm && (
                                <p className="text-gray-400 text-center py-8">No questions yet. Click "Add Question" to start.</p>
                            )}
                            {questions.map((q, i) => (
                                <Card key={q.id} className="p-4">
                                    <div className="flex justify-between items-start gap-4">
                                        <div className="flex-1">
                                            <p className="font-semibold text-gray-800">{i + 1}. {q.question}</p>
                                            <div className="grid grid-cols-2 gap-1 mt-2 text-sm text-gray-600">
                                                {(["A", "B", "C", "D"] as const).map(opt => (
                                                    q[`option${opt}` as keyof Question] && (
                                                        <span key={opt} className={`${q.correctOption === opt ? "font-bold text-green-600" : ""}`}>
                                                            {opt}. {q[`option${opt}` as keyof Question] as string}
                                                            {q.correctOption === opt && " ✓"}
                                                        </span>
                                                    )
                                                ))}
                                            </div>
                                        </div>
                                        <div className="flex gap-2 shrink-0">
                                            <Button variant="secondary" size="sm" onClick={() => startEditQuestion(q)}>Edit</Button>
                                            <Button variant="danger" size="sm" icon={<Trash2 className="w-4 h-4" />} onClick={() => q.id && handleDeleteQuestion(q.id)}>Delete</Button>
                                        </div>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
