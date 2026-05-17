export namespace AuthDtos {
    export interface Register {
        email: string;
        password: string;
        displayName: string;
    }

    export interface Login {
        username: string;
        password: string;
    }

    export interface TokenResponse {
        token: string;
        username: string; // ✅ REQUIRED
        role: string;
    }
}
