import type { AuthDtos } from "../types/auth";

const API_URL = "/api";

async function parseResponse(response: Response) {
    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
        return response.json();
    }

    const text = await response.text();

    if (!text) {
        return null;
    }

    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}

export const api = {
    async register(data: AuthDtos.Register) {
        try {
            const response = await fetch(`${API_URL}/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (!response.ok) {
                const error = await response.text();
                console.error("Registration Error:", error);
                throw new Error(error || "Registration failed");
            }
            return response.json();
        } catch (error) {
            console.error("Network/Server Error:", error);
            throw error;
        }
    },

    async login(data: AuthDtos.Login) {
        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (!response.ok) {
                const body = await parseResponse(response);
                const message = body?.error || "Login failed";
                console.error("Login Error:", message);
                throw new Error(message);
            }
            return response.json();
        } catch (error) {
            console.error("Network/Server Error:", error);
            throw error;
        }
    },

    async verifyEmail(token: string) {
        const response = await fetch(`${API_URL}/auth/verify-email?token=${encodeURIComponent(token)}`);
        const body = await parseResponse(response);
        if (!response.ok) {
            throw new Error(body?.error || "Verification failed");
        }
        return body;
    },

    async get(endpoint: string, token?: string) {
        try {
            const headers: any = {};
            if (token) {
                headers.Authorization = `Bearer ${token}`;
            }
            const response = await fetch(`${API_URL}${endpoint}`, {
                headers,
            });
            if (!response.ok) {
                const body = await parseResponse(response);
                const message =
                    (typeof body === "string" && body) ||
                    (body && typeof body === "object" && "error" in body && typeof body.error === "string" && body.error) ||
                    (body && typeof body === "object" && "message" in body && typeof body.message === "string" && body.message) ||
                    `Request failed (${response.status})`;
                throw new Error(message);
            }
            return parseResponse(response);
        } catch (error) {
            console.error("GET Error:", error);
            throw error;
        }
    },

    async post(endpoint: string, data: any, token: string) {
        try {
            const response = await fetch(`${API_URL}${endpoint}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(data),
            });
            if (!response.ok) throw new Error("Request failed");
            return parseResponse(response);
        } catch (error) {
            console.error("POST Error:", error);
            throw error;
        }
    },
    async put(endpoint: string, data: any, token: string) {
        try {
            const response = await fetch(`${API_URL}${endpoint}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                const error = await response.text();
                throw new Error(error || "PUT request failed");
            }

            return parseResponse(response);
        } catch (error) {
            console.error("PUT Error:", error);
            throw error;
        }
    },

    async delete(endpoint: string, token: string) {
        try {
            const response = await fetch(`${API_URL}${endpoint}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                const error = await response.text();
                throw new Error(error || "DELETE request failed");
            }

            return parseResponse(response);
        } catch (error) {
            console.error("DELETE Error:", error);
            throw error;
        }
    },

    async patch(endpoint: string, token: string) {
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: "PATCH",
            headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) {
            const error = await response.text();
            throw new Error(error || "PATCH request failed");
        }
        return parseResponse(response);
    },

    async getQuiz(lessonId: number, token: string) {
        const response = await fetch(`${API_URL}/quiz/lesson/${lessonId}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        if (response.status === 400) return null; // no quiz for this lesson
        if (!response.ok) throw new Error("Failed to load quiz");
        return response.json();
    },

    async submitQuiz(quizId: number, answers: Record<number, string>, token: string) {
        const response = await fetch(`${API_URL}/quiz/submit/${quizId}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(answers),
        });
        if (!response.ok) {
            const body = await parseResponse(response);
            const message =
                (typeof body === "string" && body) ||
                (body && typeof body === "object" && "error" in body && typeof body.error === "string" && body.error) ||
                (body && typeof body === "object" && "message" in body && typeof body.message === "string" && body.message) ||
                `Failed to submit quiz (${response.status})`;
            throw new Error(message);
        }
        return response.json();
    },

    async createQuiz(lessonId: number, data: any, token: string) {
        const response = await fetch(`${API_URL}/quiz/lesson/${lessonId}`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error("Failed to create quiz");
        return response.json();
    },

    async updateQuiz(quizId: number, data: any, token: string) {
        const response = await fetch(`${API_URL}/quiz/${quizId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error("Failed to update quiz");
        return response.json();
    },

    async deleteQuiz(quizId: number, token: string) {
        const response = await fetch(`${API_URL}/quiz/${quizId}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) throw new Error("Failed to delete quiz");
    },

    async addQuestion(quizId: number, question: any, token: string) {
        const response = await fetch(`${API_URL}/quiz/${quizId}/questions`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify(question),
        });
        if (!response.ok) throw new Error("Failed to add question");
        return response.json();
    },

    async updateQuestion(questionId: number, question: any, token: string) {
        const response = await fetch(`${API_URL}/quiz/questions/${questionId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify(question),
        });
        if (!response.ok) throw new Error("Failed to update question");
        return response.json();
    },

    async deleteQuestion(questionId: number, token: string) {
        const response = await fetch(`${API_URL}/quiz/questions/${questionId}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) throw new Error("Failed to delete question");
    },

};
