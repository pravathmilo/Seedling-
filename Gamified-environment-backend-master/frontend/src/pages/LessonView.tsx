import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { useSearchParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { completeLesson } from "../services/LessonService";
import { Button } from "../components/Button";
import { Check, ArrowLeft, Trophy } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";


export const LessonView: React.FC = () => {

    const { id } = useParams();
    const { token } = useAuth();

    const [lesson, setLesson] = useState<any>(null);
    const [fileUrl, setFileUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [completing, setCompleting] = useState(false);
    const [completed, setCompleted] = useState(false);

    // Quiz state
    const [quiz, setQuiz] = useState<any>(null);
    const [showQuiz, setShowQuiz] = useState(false);
    const [answers, setAnswers] = useState<Record<number, string>>({});
    const [quizResult, setQuizResult] = useState<any>(null);
    const [submittingQuiz, setSubmittingQuiz] = useState(false);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [quizError, setQuizError] = useState("");
    const [xpAnimation, setXpAnimation] = useState<{ amount: number; label: string } | null>(null);

    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const isPreview = searchParams.get("preview") === "true";

    useEffect(() => {
        let objectUrl: string | null = null;

        async function loadLesson() {
            if (!token || !id) {
                setError("Please log in to view lesson content.");
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError("");

                const data = await api.get(`/lessons/${id}`, token);
                // If lesson is draft and not preview -> block student
                if (!data.published && !isPreview) {
                    navigate("/lessons");
                    return;
                }
                setLesson(data);
                const alreadyCompleted = data.completed ?? false;
                setCompleted(alreadyCompleted);

                // Load quiz (if any) on page load
                try {
                    const q = await api.getQuiz(Number(id), token);
                    if (q) {
                        console.log("Quiz loaded:", { id: q.id, title: q.title, questions: q.questions?.length || 0 });
                        setQuiz(q);
                        console.log("Quiz set in state");
                    } else {
                        console.log("No quiz returned for lesson", id);
                    }
                } catch (e) {
                    // No quiz for this lesson — that's fine
                    console.log("Error loading quiz:", e);
                }

                // If PDF exists, fetch securely via the frontend proxy.
                if (data.fileUrl?.endsWith(".pdf")) {
                    const response = await fetch(`/api${data.fileUrl}`, {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    });

                    if (!response.ok) {
                        throw new Error("Failed to load lesson file");
                    }

                    const blob = await response.blob();
                    objectUrl = URL.createObjectURL(blob);
                    setFileUrl(objectUrl);
                } else {
                    setFileUrl(null);
                }
            } catch (e) {
                console.error(e);
                setError("Failed to load lesson content.");
            } finally {
                setLoading(false);
            }
        }

        loadLesson();

        return () => {
            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [id, token, isPreview, navigate]);

    if (loading) return <div className="p-10">Loading lesson...</div>;

    if (error) {
        return (
            <div className="p-10 max-w-5xl mx-auto">
                <p className="text-red-600 font-semibold">{error}</p>
            </div>
        );
    }

    if (!lesson) return <div className="p-10">Lesson not found.</div>;

    async function handleComplete() {
        if (!token || !id || completing || completed) return;
        setCompleting(true);
        try {
            await completeLesson(Number(id), token);
            setCompleted(true);
            setXpAnimation({ amount: Number(lesson?.xpReward || 0), label: "Lesson Complete" });
            window.setTimeout(() => setXpAnimation(null), 1800);
            // Show quiz automatically after completing (if one was loaded)
            if (quiz) {
                setShowQuiz(true);
            } else {
                // Try fetching in case it wasn't loaded yet
                try {
                    const q = await api.getQuiz(Number(id), token);
                    if (q) {
                        setQuiz(q);
                        setShowQuiz(true);
                    }
                } catch { /* no quiz */ }
            }
        } catch (e) {
            console.error(e);
        } finally {
            setCompleting(false);
        }
    }

    async function handleSubmitQuiz() {
        if (!token || !quiz) return;
        setSubmittingQuiz(true);
        setQuizError("");
        try {
            const result = await api.submitQuiz(quiz.id, answers, token);
            setQuizResult(result);
            setXpAnimation({ amount: Number(result?.xpDeltaAwarded ?? result?.xpAwarded ?? 0), label: "Quiz Bonus" });
            window.setTimeout(() => setXpAnimation(null), 1800);
        } catch (e) {
            console.error(e);
            setQuizError(e instanceof Error ? e.message : "Failed to submit quiz");
        } finally {
            setSubmittingQuiz(false);
        }
    }

    const allAnswered = quiz?.questions?.length > 0 &&
        quiz.questions.every((q: any) => answers[q.id]);

    // Sequential quiz helpers
    const currentQ = quiz?.questions?.[currentQuestionIndex];
    const isLastQuestion = quiz?.questions && currentQuestionIndex === quiz.questions.length - 1;
    const currentAnswered = currentQ && answers[currentQ.id];

    return (
        <div className="p-10 max-w-5xl mx-auto">

            <AnimatePresence>
                {xpAnimation && (
                    <motion.div
                        key={`${xpAnimation.label}-${xpAnimation.amount}`}
                        initial={{ opacity: 0, y: 20, scale: 0.85 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -30, scale: 1.05 }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        className="fixed top-24 right-8 z-50"
                    >
                        <div className="rounded-2xl border border-yellow-200 bg-gradient-to-r from-yellow-100 to-amber-100 px-5 py-3 shadow-xl">
                            <div className="text-xs font-semibold tracking-wide text-yellow-800">{xpAnimation.label}</div>
                            <div className="text-2xl font-extrabold text-amber-700">+{xpAnimation.amount} XP</div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <button
                onClick={() => navigate("/lessons")}
                className="flex items-center gap-2 text-gray-500 hover:text-gray-800 mb-6 transition-colors"
            >
                <ArrowLeft className="w-4 h-4" /> Back to Lessons
            </button>

            <h1 className="text-4xl font-bold mb-6">
                {lesson.title}
            </h1>

            {/* HTML content */}
            {lesson.content && (
                <iframe
                    srcDoc={`<!DOCTYPE html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/quill@2/dist/quill.snow.css">
<style>body{font-family:Inter,sans-serif;padding:1rem 1.5rem;margin:0;}.ql-editor{padding:0;min-height:unset;}</style>
</head><body><div class="ql-editor">${lesson.content}</div></body></html>`}
                    className="w-full rounded-xl border border-gray-100"
                    style={{ minHeight: "400px", height: "auto" }}
                    onLoad={(e) => {
                        const iframe = e.currentTarget;
                        iframe.style.height = (iframe.contentDocument?.body.scrollHeight ?? 400) + 32 + "px";
                    }}
                    sandbox="allow-same-origin"
                />
            )}

            {/* PDF rendering */}
            {fileUrl && (
                <iframe
                    src={fileUrl}
                    className="w-full h-[80vh] rounded-xl mt-6"
                />
            )}

            {/* Complete button */}
            {!isPreview && !showQuiz && (
                <div className="mt-10 flex justify-end gap-3">
                    {completed ? (
                        <>
                            <div className="flex items-center gap-2 text-green-600 font-semibold text-lg">
                                <Check className="w-6 h-6" /> Lesson Completed!
                            </div>
                            {quiz && (
                                <Button
                                    variant="primary"
                                    onClick={() => { setCurrentQuestionIndex(0); setAnswers({}); setQuizResult(null); setQuizError(""); setShowQuiz(true); }}
                                    icon={<Trophy className="w-5 h-5" />}
                                >
                                    Take Quiz
                                </Button>
                            )}
                        </>
                    ) : (
                        <Button
                            variant="success"
                            onClick={handleComplete}
                            disabled={completing}
                            icon={<Check className="w-5 h-5" />}
                        >
                            {completing ? "Saving..." : "Mark as Complete"}
                        </Button>
                    )}
                </div>
            )}

            {/* Quiz section */}
            {showQuiz && quiz && (
                <div className="mt-12 border-t pt-10">
                    <div className="flex items-center gap-3 mb-6">
                        <Trophy className="w-7 h-7 text-yellow-500" />
                        <h2 className="text-2xl font-bold">Lesson Quiz</h2>
                    </div>

                    {!quizResult ? (
                        <>
                            {/* Progress indicator */}
                            <div className="flex items-center justify-between mb-4">
                                <span className="text-sm text-gray-500 font-medium">
                                    Question {currentQuestionIndex + 1} of {quiz.questions.length}
                                </span>
                                <div className="flex gap-1">
                                    {quiz.questions.map((_: any, i: number) => (
                                        <div
                                            key={i}
                                            className={`w-3 h-3 rounded-full transition-all ${
                                                i < currentQuestionIndex ? "bg-green-500" :
                                                i === currentQuestionIndex ? "bg-primary" : "bg-gray-200"
                                            }`}
                                        />
                                    ))}
                                </div>
                            </div>

                            {currentQ && (
                                <div className="bg-white rounded-2xl border shadow-sm p-6">
                                    <p className="font-semibold text-gray-800 mb-4 text-lg">
                                        {currentQuestionIndex + 1}. {currentQ.question}
                                    </p>
                                    <div className="space-y-2">
                                        {["A", "B", "C", "D"].map((opt) => {
                                            const text = currentQ[`option${opt}`];
                                            if (!text) return null;
                                            return (
                                                <label
                                                    key={opt}
                                                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all
                                                        ${answers[currentQ.id] === opt
                                                            ? "border-primary bg-primary/10 font-medium"
                                                            : "border-gray-200 hover:border-gray-400"}`}
                                                >
                                                    <input
                                                        type="radio"
                                                        name={`q-${currentQ.id}`}
                                                        value={opt}
                                                        checked={answers[currentQ.id] === opt}
                                                        onChange={() => setAnswers(prev => ({ ...prev, [currentQ.id]: opt }))}
                                                        className="accent-primary"
                                                    />
                                                    <span className="text-gray-700">{opt}. {text}</span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {quizError && (
                                <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 font-medium">
                                    {quizError}
                                </div>
                            )}

                            <div className="mt-8 flex justify-end">
                                {!isLastQuestion ? (
                                    <Button
                                        variant="primary"
                                        onClick={() => setCurrentQuestionIndex(i => i + 1)}
                                        disabled={!currentAnswered}
                                    >
                                        Next →
                                    </Button>
                                ) : (
                                    <Button
                                        variant="primary"
                                        onClick={handleSubmitQuiz}
                                        disabled={!allAnswered || submittingQuiz}
                                        icon={<Check className="w-5 h-5" />}
                                    >
                                        {submittingQuiz ? "Submitting..." : "Submit Quiz"}
                                    </Button>
                                )}
                            </div>
                        </>
                    ) : (
                        <div className="bg-white rounded-2xl border shadow-sm p-8 text-center">
                            <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
                            <h3 className="text-2xl font-bold mb-2">Quiz Complete!</h3>
                            <p className="text-gray-600 text-lg mb-6">
                                You got <span className="font-bold text-green-600">{quizResult.correctAnswers}</span> out of{" "}
                                <span className="font-bold">{quizResult.totalQuestions}</span> correct
                            </p>
                            <div className="inline-block bg-yellow-50 border border-yellow-200 rounded-xl px-6 py-3 mb-6">
                                <span className="text-yellow-700 font-bold text-xl">+{quizResult.xpDeltaAwarded ?? quizResult.xpAwarded} XP</span>
                            </div>
                            {typeof quizResult.previousXpAwarded === "number" && (
                                <p className="text-sm text-gray-500 mb-6">
                                    Latest saved quiz score: {quizResult.xpAwarded} XP
                                </p>
                            )}
                            <div>
                                <Button variant="primary" onClick={() => navigate("/lessons")}>
                                    Back to Lessons
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
