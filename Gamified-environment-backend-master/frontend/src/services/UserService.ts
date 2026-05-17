import type {UserProfile} from "../types/UserProfile.ts";

const API_URL = "/api";

export async function getCurrentUser(token: string): Promise<UserProfile> {
    if (!token) {
        throw new Error("Missing authentication token");
    }

    const response = await fetch(`${API_URL}/user/me`, {
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        }
    });

    if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
            throw new Error("Unauthorized");
        }
        throw new Error("Failed to fetch user");
    }

    return response.json();
}