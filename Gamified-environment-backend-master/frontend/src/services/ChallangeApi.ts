import type { Challenge } from "../types/Challenge";

const API_URL = "/api/challenges"; // change to your backend

type ChallengePayload = {
    title: string;
    description: string;
    difficulty: "EASY" | "MEDIUM" | "HARD";
    xpReward: number;
};

export type ChallengeSubmissionDetails = {
    id: number;
    challengeId: number;
    challengeTitle: string;
    timestamp: number;
    fileName: string;
    status: "PENDING" | "APPROVED" | "REJECTED";
    username: string;
};

function getTokenOrThrow() {
    const token = localStorage.getItem("token");
    if (!token) {
        throw new Error("Not authenticated");
    }
    return token;
}

export async function fetchChallenges(): Promise<Challenge[]> {
    const token = getTokenOrThrow();

    const res = await fetch(API_URL, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`, // include token in header
        },
    });

    if (!res.ok) {
        throw new Error("Failed to fetch challenges");
    }

    return res.json();
}

export async function fetchMySubmittedChallengeIds(): Promise<number[]> {
    const token = getTokenOrThrow();

    const res = await fetch(`${API_URL}/submissions/me`, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token}`,
        },
    });

    if (!res.ok) {
        throw new Error("Failed to fetch submitted challenges");
    }

    return res.json();
}

export async function fetchMySubmissionDetails(): Promise<ChallengeSubmissionDetails[]> {
    const token = getTokenOrThrow();

    const res = await fetch(`${API_URL}/submissions/me/details`, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token}`,
        },
    });

    if (!res.ok) {
        throw new Error("Failed to fetch submission details");
    }

    return res.json();
}

export async function createChallenge(payload: ChallengePayload): Promise<Challenge> {
    const token = getTokenOrThrow();

    const res = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
    });

    if (!res.ok) {
        throw new Error("Failed to create challenge");
    }

    return res.json();
}

export async function updateChallenge(id: number, payload: ChallengePayload): Promise<Challenge> {
    const token = getTokenOrThrow();

    const res = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
    });

    if (!res.ok) {
        throw new Error("Failed to update challenge");
    }

    return res.json();
}

export async function deleteChallenge(id: number): Promise<void> {
    const token = getTokenOrThrow();

    const res = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
            "Authorization": `Bearer ${token}`,
        },
    });

    if (!res.ok) {
        throw new Error("Failed to delete challenge");
    }
}

export async function submitChallenge(id: number, file: File): Promise<string> {
    const token = getTokenOrThrow();

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch(`${API_URL}/${id}/submit`, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${token}`,
        },
        body: formData,
    });

    if (!res.ok) {
        throw new Error("Failed to submit challenge");
    }

    return res.text();
}

export async function fetchAllSubmissions(): Promise<ChallengeSubmissionDetails[]> {
    const token = getTokenOrThrow();
    const res = await fetch(`${API_URL}/submissions/all`, {
        headers: { "Authorization": `Bearer ${token}` },
    });
    if (!res.ok) throw new Error("Failed to fetch submissions");
    return res.json();
}

export async function reviewSubmission(id: number, status: "APPROVED" | "REJECTED"): Promise<string> {
    const token = getTokenOrThrow();
    const res = await fetch(`${API_URL}/submissions/${id}/review`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
    });
    if (!res.ok) throw new Error("Failed to review submission");
    return res.text();
}

export async function getSubmissionImageBlob(submissionId: number): Promise<string> {
    const token = getTokenOrThrow();
    const res = await fetch(`${API_URL}/submissions/${submissionId}/image`, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token}`,
        },
    });

    if (!res.ok) {
        throw new Error("Failed to load submission image");
    }

    const blob = await res.blob();
    return URL.createObjectURL(blob);
}
