export interface UserBadge {
    id: number;
    code?: string;
    name?: string;
    title?: string;
    description?: string;
    tier?: string;
}

export interface UserProfile {
    id: number;
    username: string;
    displayName: string;
    xp: number;
    level: number;
    streak: number;
    gems: number;
    role: string;
    avatar: string;
    createdAt: string;
    lastLoginAt: string | null;
    badges: UserBadge[];
}